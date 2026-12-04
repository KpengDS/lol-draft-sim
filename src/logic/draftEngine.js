export const DRAFT_SEQUENCE = [
  // Ban Phase 1: B1, R1, B2, R2, B3, R3
  { index: 0, phase: 'Ban Phase 1', side: 'blue', action: 'ban', slotIndex: 0, shortLabel: 'B1', label: 'BLUE SIDE — BAN 1' },
  { index: 1, phase: 'Ban Phase 1', side: 'red', action: 'ban', slotIndex: 0, shortLabel: 'R1', label: 'RED SIDE — BAN 1' },
  { index: 2, phase: 'Ban Phase 1', side: 'blue', action: 'ban', slotIndex: 1, shortLabel: 'B2', label: 'BLUE SIDE — BAN 2' },
  { index: 3, phase: 'Ban Phase 1', side: 'red', action: 'ban', slotIndex: 1, shortLabel: 'R2', label: 'RED SIDE — BAN 2' },
  { index: 4, phase: 'Ban Phase 1', side: 'blue', action: 'ban', slotIndex: 2, shortLabel: 'B3', label: 'BLUE SIDE — BAN 3' },
  { index: 5, phase: 'Ban Phase 1', side: 'red', action: 'ban', slotIndex: 2, shortLabel: 'R3', label: 'RED SIDE — BAN 3' },

  // Pick Phase 1: B1, R1, R2, B2, B3, R3
  { index: 6, phase: 'Pick Phase 1', side: 'blue', action: 'pick', slotIndex: 0, shortLabel: 'B1', label: 'BLUE SIDE — PICK 1' },
  { index: 7, phase: 'Pick Phase 1', side: 'red', action: 'pick', slotIndex: 0, shortLabel: 'R1', label: 'RED SIDE — PICK 1' },
  { index: 8, phase: 'Pick Phase 1', side: 'red', action: 'pick', slotIndex: 1, shortLabel: 'R2', label: 'RED SIDE — PICK 2' },
  { index: 9, phase: 'Pick Phase 1', side: 'blue', action: 'pick', slotIndex: 1, shortLabel: 'B2', label: 'BLUE SIDE — PICK 2' },
  { index: 10, phase: 'Pick Phase 1', side: 'blue', action: 'pick', slotIndex: 2, shortLabel: 'B3', label: 'BLUE SIDE — PICK 3' },
  { index: 11, phase: 'Pick Phase 1', side: 'red', action: 'pick', slotIndex: 2, shortLabel: 'R3', label: 'RED SIDE — PICK 3' },

  // Ban Phase 2: R4, B4, R5, B5
  { index: 12, phase: 'Ban Phase 2', side: 'red', action: 'ban', slotIndex: 3, shortLabel: 'R4', label: 'RED SIDE — BAN 4' },
  { index: 13, phase: 'Ban Phase 2', side: 'blue', action: 'ban', slotIndex: 3, shortLabel: 'B4', label: 'BLUE SIDE — BAN 4' },
  { index: 14, phase: 'Ban Phase 2', side: 'red', action: 'ban', slotIndex: 4, shortLabel: 'R5', label: 'RED SIDE — BAN 5' },
  { index: 15, phase: 'Ban Phase 2', side: 'blue', action: 'ban', slotIndex: 4, shortLabel: 'B5', label: 'BLUE SIDE — BAN 5' },

  // Pick Phase 2: R4, B4, B5, R5
  { index: 16, phase: 'Pick Phase 2', side: 'red', action: 'pick', slotIndex: 3, shortLabel: 'R4', label: 'RED SIDE — PICK 4' },
  { index: 17, phase: 'Pick Phase 2', side: 'blue', action: 'pick', slotIndex: 3, shortLabel: 'B4', label: 'BLUE SIDE — PICK 4' },
  { index: 18, phase: 'Pick Phase 2', side: 'blue', action: 'pick', slotIndex: 4, shortLabel: 'B5', label: 'BLUE SIDE — PICK 5' },
  { index: 19, phase: 'Pick Phase 2', side: 'red', action: 'pick', slotIndex: 4, shortLabel: 'R5', label: 'RED SIDE — PICK 5' },
]

export const TOTAL_DRAFT_STEPS = DRAFT_SEQUENCE.length

export const SERIES_FORMATS = {
  BO1: 1,
  BO3: 3,
  BO5: 5,
}

const SLOT_FIELD_BY_STEP = {
  blue: { ban: 'blueBans', pick: 'bluePicks' },
  red: { ban: 'redBans', pick: 'redPicks' },
}

/**
 * Return the maximum number of games for a series format.
 */
export function getMaxGames(seriesFormat) {
  return SERIES_FORMATS[seriesFormat] ?? 1
}

/**
 * Create a fresh initial draft state for a single game.
 */
export function createInitialDraftState() {
  return {
    currentStep: 0,
    blueBans: Array(5).fill(null),
    redBans: Array(5).fill(null),
    bluePicks: Array(5).fill(null),
    redPicks: Array(5).fill(null),
    history: [],
  }
}

/**
 * Return the active step descriptor, or null once all 20 steps are complete.
 */
export function getCurrentTurn(state) {
  return DRAFT_SEQUENCE[state.currentStep] ?? null
}

/**
 * Return true if the 20-step draft has finished.
 */
export function isDraftComplete(state) {
  return state.currentStep >= TOTAL_DRAFT_STEPS
}

/**
 * Collect all champion IDs that have already been banned or picked in this game.
 */
export function getUnavailableChampionIds(state) {
  const unavailable = new Set()
  const lists = [state.blueBans, state.redBans, state.bluePicks, state.redPicks]
  for (const list of lists) {
    for (const champId of list) {
      if (champId) {
        unavailable.add(champId)
      }
    }
  }
  return unavailable
}

/**
 * Collect all champion IDs locked by Fearless Draft from completed games in the series.
 */
export function getFearlessLockedIds(completedGames, fearlessEnabled) {
  const locked = new Set()
  if (!fearlessEnabled) return locked

  for (const game of completedGames) {
    for (const champId of game.bluePicks) {
      if (champId) locked.add(champId)
    }
    for (const champId of game.redPicks) {
      if (champId) locked.add(champId)
    }
  }
  return locked
}

/**
 * Lock in a champion for the current draft step.
 * Optionally accepts extraBlockedIds (such as Fearless Draft locked IDs).
 */
export function lockInChampion(state, championId, extraBlockedIds = null) {
  if (!championId) return state

  const turn = getCurrentTurn(state)
  if (!turn) return state

  const unavailable = getUnavailableChampionIds(state)
  if (unavailable.has(championId)) return state
  if (extraBlockedIds?.has(championId)) return state

  const targetField = SLOT_FIELD_BY_STEP[turn.side][turn.action]
  const nextSlots = [...state[targetField]]
  nextSlots[turn.slotIndex] = championId

  const snapshot = {
    currentStep: state.currentStep,
    blueBans: [...state.blueBans],
    redBans: [...state.redBans],
    bluePicks: [...state.bluePicks],
    redPicks: [...state.redPicks],
  }

  return {
    ...state,
    [targetField]: nextSlots,
    currentStep: state.currentStep + 1,
    history: [...state.history, snapshot],
  }
}

/**
 * Revert the most recent ban or pick.
 */
export function undoDraftStep(state) {
  if (state.history.length === 0) return state

  const previous = state.history[state.history.length - 1]
  return {
    ...previous,
    history: state.history.slice(0, -1),
  }
}

/**
 * Revert steps until it is targetSide's turn again (used in vs Bot mode).
 */
export function undoToSide(state, targetSide = 'blue') {
  if (state.history.length === 0) return state

  let next = undoDraftStep(state)
  while (next.history.length > 0 && getCurrentTurn(next)?.side !== targetSide) {
    next = undoDraftStep(next)
  }
  return next
}

/**
 * Reset the current game back to step 0.
 */
export function resetDraftState() {
  return createInitialDraftState()
}
