import { STANDARD_ROLES, getBestRoleAssignment } from './roleCoverage.js'

export const TRAIT_DEFINITIONS = [
  { key: 'frontline', label: 'Frontline / Tank', tags: ['Tank', 'Frontline'] },
  { key: 'engage', label: 'Engage / CC', tags: ['Engage', 'CC'] },
  { key: 'poke', label: 'Poke / Range', tags: ['Poke'] },
  { key: 'scaling', label: 'Hypercarry / Scaling', tags: ['Hypercarry', 'Scaling'] },
  { key: 'utility', label: 'Utility / Peel', tags: ['Utility', 'Peel', 'Enchanter'] },
]

function computePercentages(counts, total) {
  if (total === 0) {
    return counts.map(() => 0)
  }

  const exact = counts.map((c) => (c / total) * 100)
  const floored = exact.map((val) => Math.floor(val))
  let remainder = 100 - floored.reduce((sum, val) => sum + val, 0)

  const order = exact
    .map((val, idx) => ({ idx, frac: val - floored[idx] }))
    .sort((a, b) => b.frac - a.frac)

  for (let i = 0; i < remainder; i += 1) {
    floored[order[i].idx] += 1
  }

  return floored
}

function buildInsights({ total, adCount, apCount, traits, roleCoverage }) {
  if (total < 3) return []

  const warnings = []

  if (adCount >= 3 && apCount === 0 && adCount / total >= 0.65) {
    warnings.push({
      type: 'warning',
      message: 'Heavy AD damage — vulnerable to armor stacking',
    })
  } else if (apCount >= 3 && adCount === 0 && apCount / total >= 0.65) {
    warnings.push({
      type: 'warning',
      message: 'Heavy AP damage — vulnerable to magic resist',
    })
  }

  if (traits.frontline === 0) {
    warnings.push({
      type: 'warning',
      message: 'No dedicated frontline/tank',
    })
  }

  if (traits.engage === 0) {
    warnings.push({
      type: 'warning',
      message: 'Limited hard engage',
    })
  }

  if (total === 5 && roleCoverage.missingRoles.length > 0) {
    warnings.push({
      type: 'warning',
      message: `Missing role coverage: ${roleCoverage.missingRoles.join(', ')}`,
    })
  }

  if (warnings.length > 0) {
    return warnings
  }

  const positives = [
    {
      type: 'positive',
      message: 'Balanced damage & frontline',
    },
  ]

  if (traits.engage >= 2) {
    positives.push({
      type: 'positive',
      message: 'Strong engage & pick potential',
    })
  } else if (traits.scaling >= 2) {
    positives.push({
      type: 'positive',
      message: 'Strong late-game scaling',
    })
  }

  return positives
}

/**
 * Analyze a team's picked champions for damage split, comp traits, role coverage, and insights.
 */
export function analyzeTeamComp(pickedChampions) {
  const validPicks = (pickedChampions ?? []).filter(Boolean)
  const total = validPicks.length

  let adCount = 0
  let apCount = 0
  let mixedCount = 0

  for (const champ of validPicks) {
    if (champ.damageType === 'AD') adCount += 1
    else if (champ.damageType === 'AP') apCount += 1
    else mixedCount += 1
  }

  const [adPct, mixedPct, apPct] = computePercentages(
    [adCount, mixedCount, apCount],
    total,
  )

  const traits = {}
  for (const def of TRAIT_DEFINITIONS) {
    traits[def.key] = validPicks.filter((champ) =>
      (champ.tags ?? []).some((tag) => def.tags.includes(tag)),
    ).length
  }

  const roleCoverage = getBestRoleAssignment(validPicks)
  const insights = buildInsights({
    total,
    adCount,
    apCount,
    traits,
    roleCoverage,
  })

  return {
    total,
    damage: {
      adCount,
      apCount,
      mixedCount,
      adPct,
      apPct,
      mixedPct,
    },
    traits,
    roleCoverage: {
      roles: STANDARD_ROLES,
      coveredCount: roleCoverage.coveredCount,
      coveredRoles: roleCoverage.coveredRoles,
      missingRoles: roleCoverage.missingRoles,
    },
    insights,
  }
}
