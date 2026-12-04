export const STANDARD_ROLES = ['Top', 'Jungle', 'Mid', 'Bot', 'Support']

/**
 * Compute an optimal assignment of picked champions to distinct standard roles.
 * Returns covered role count, covered Set, missing role list, and role-to-champion map.
 */
export function getBestRoleAssignment(pickedChamps) {
  if (!pickedChamps || pickedChamps.length === 0) {
    return {
      coveredCount: 0,
      coveredRoles: new Set(),
      missingRoles: [...STANDARD_ROLES],
      assignment: {},
    }
  }

  let bestAssignment = {}
  let bestCount = -1

  function backtrack(index, currentMap) {
    if (index >= pickedChamps.length) {
      const count = Object.keys(currentMap).length
      if (count > bestCount) {
        bestCount = count
        bestAssignment = { ...currentMap }
      }
      return
    }

    // Prune branches that cannot beat the best assignment found so far
    const remaining = pickedChamps.length - index
    if (Object.keys(currentMap).length + remaining <= bestCount) {
      return
    }

    const champ = pickedChamps[index]
    for (const role of champ.roles ?? []) {
      if (!currentMap[role] && STANDARD_ROLES.includes(role)) {
        currentMap[role] = champ
        backtrack(index + 1, currentMap)
        delete currentMap[role]
      }
    }

    // Also allow leaving this champion unassigned if another arrangement fits better
    backtrack(index + 1, currentMap)
  }

  backtrack(0, {})

  const coveredRoles = new Set(Object.keys(bestAssignment))
  const missingRoles = STANDARD_ROLES.filter((role) => !coveredRoles.has(role))

  return {
    coveredCount: coveredRoles.size,
    coveredRoles,
    missingRoles,
    assignment: bestAssignment,
  }
}

/**
 * Return the maximum number of distinct standard roles covered by picked champions.
 */
export function getMaxRoleCoverage(pickedChamps) {
  return getBestRoleAssignment(pickedChamps).coveredCount
}
