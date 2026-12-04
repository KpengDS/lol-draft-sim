const ALL_ROLES = ['Top', 'Jungle', 'Mid', 'Bot', 'Support']

const HIGH_IMPACT_TAG_SCORES = {
  Engage: 4,
  Hypercarry: 4,
  Tank: 3,
  Frontline: 3,
  Utility: 3,
  CC: 2,
  Poke: 2,
  Burst: 2,
  Assassin: 2,
  Scaling: 2,
}

/**
 * Compute the maximum number of distinct standard roles covered by a list of champions.
 */
export function getMaxRoleCoverage(pickedChamps) {
  if (pickedChamps.length === 0) return 0

  function backtrack(index, usedRoles) {
    if (index >= pickedChamps.length) return usedRoles.size

    // Option 1: assign this champion to an available role it plays
    let best = backtrack(index + 1, usedRoles)
    for (const role of pickedChamps[index].roles) {
      if (!usedRoles.has(role) && ALL_ROLES.includes(role)) {
        usedRoles.add(role)
        const count = backtrack(index + 1, usedRoles)
        if (count > best) best = count
        usedRoles.delete(role)
      }
    }
    return best
  }

  return backtrack(0, new Set())
}

function getDamageCounts(pickedChamps) {
  let ad = 0
  let ap = 0
  for (const champ of pickedChamps) {
    if (champ.damageType === 'AD') ad += 1
    else if (champ.damageType === 'AP') ap += 1
    else {
      ad += 0.5
      ap += 0.5
    }
  }
  return { ad, ap }
}

function scoreTagImpact(champ) {
  let score = 0
  for (const tag of champ.tags) {
    score += HIGH_IMPACT_TAG_SCORES[tag] ?? 1
  }
  return score
}

function pickFromTopScored(scoredList, maxCandidates = 3, maxScoreGap = 4) {
  if (scoredList.length === 0) return null
  scoredList.sort((a, b) => b.score - a.score)
  const topScore = scoredList[0].score
  const pool = scoredList
    .slice(0, maxCandidates)
    .filter((entry) => topScore - entry.score <= maxScoreGap)
  const chosen = pool[Math.floor(Math.random() * pool.length)]
  return chosen.champ
}

function chooseBotBan({ available, draftState, championsById, currentTurn }) {
  const bluePickedChamps = draftState.bluePicks
    .map((id) => (id ? championsById[id] : null))
    .filter(Boolean)
  const blueCoverage = getMaxRoleCoverage(bluePickedChamps)
  const isBanPhase2 = currentTurn.index >= 12

  const scored = available.map((champ) => {
    let score = scoreTagImpact(champ)
    score += (champ.roles.length - 1) * 4

    // In Ban Phase 2, target roles Blue Side has not yet picked
    if (isBanPhase2) {
      const nextCoverage = getMaxRoleCoverage([...bluePickedChamps, champ])
      if (nextCoverage > blueCoverage) {
        score += 7
      }
    }

    return { champ, score }
  })

  return pickFromTopScored(scored, 4, 5)
}

function chooseBotPick({ available, draftState, championsById }) {
  const redPickedChamps = draftState.redPicks
    .map((id) => (id ? championsById[id] : null))
    .filter(Boolean)

  const currentCoverage = getMaxRoleCoverage(redPickedChamps)
  const { ad, ap } = getDamageCounts(redPickedChamps)
  const hasFrontline = redPickedChamps.some(
    (c) => c.tags.includes('Tank') || c.tags.includes('Frontline'),
  )
  const hasEngage = redPickedChamps.some((c) => c.tags.includes('Engage'))

  const scored = available.map((champ) => {
    let score = 0

    // Prioritize filling uncovered roles
    const nextCoverage = getMaxRoleCoverage([...redPickedChamps, champ])
    if (nextCoverage > currentCoverage) {
      score += 30
    }

    // Balance AD / AP damage profile
    if (ad >= 2 && ap < 1) {
      if (champ.damageType === 'AP') score += 14
      else if (champ.damageType === 'Mixed') score += 7
      else score -= 6
    } else if (ap >= 2 && ad < 1) {
      if (champ.damageType === 'AD') score += 14
      else if (champ.damageType === 'Mixed') score += 7
      else score -= 6
    } else if (ad > ap + 0.5) {
      if (champ.damageType === 'AP') score += 6
      else if (champ.damageType === 'Mixed') score += 3
    } else if (ap > ad + 0.5) {
      if (champ.damageType === 'AD') score += 6
      else if (champ.damageType === 'Mixed') score += 3
    }

    // Add frontline / engage if lacking later in the draft
    if (!hasFrontline && redPickedChamps.length >= 2) {
      if (champ.tags.includes('Tank') || champ.tags.includes('Frontline')) {
        score += 6
      }
    }
    if (!hasEngage && redPickedChamps.length >= 2 && champ.tags.includes('Engage')) {
      score += 4
    }

    score += Math.min(scoreTagImpact(champ), 8) * 0.4
    return { champ, score }
  })

  return pickFromTopScored(scored, 3, 4)
}

/**
 * Select a champion for Red Side Bot based on the current draft step.
 */
export function chooseBotChampion({
  champions,
  championsById,
  draftState,
  unavailableIds,
  fearlessLockedIds,
  currentTurn,
}) {
  if (!currentTurn) return null

  const available = champions.filter(
    (champ) => !unavailableIds.has(champ.id) && !fearlessLockedIds.has(champ.id),
  )
  if (available.length === 0) return null

  if (currentTurn.action === 'ban') {
    return chooseBotBan({ available, draftState, championsById, currentTurn })
  }

  return chooseBotPick({ available, draftState, championsById })
}
