import { analyzeTeamComp } from './compAnalyzer.js'
import { isDraftComplete } from './draftEngine.js'

/**
 * Return true if at least one ban or pick exists in the current game or series history.
 */
export function hasAnyDraftAction(draftState, completedGames) {
  return completedGames.length > 0 || draftState.currentStep > 0
}

/**
 * Combine completed series games with the active game if it has any picks or bans.
 */
export function buildSeriesGamesList({ completedGames, draftState, currentGame }) {
  const games = [...completedGames]
  if (draftState.currentStep > 0) {
    games.push({
      gameNumber: currentGame,
      blueBans: [...draftState.blueBans],
      redBans: [...draftState.redBans],
      bluePicks: [...draftState.bluePicks],
      redPicks: [...draftState.redPicks],
      inProgress: !isDraftComplete(draftState),
    })
  }
  return games
}

function resolveChampName(champId, championsById) {
  if (!champId) return '—'
  return championsById[champId]?.name ?? champId
}

function formatPickCell(champId, championsById) {
  if (!champId) return '—'
  const champ = championsById[champId]
  if (!champ) return champId
  return `${champ.name} (${champ.roles.join('/')} · ${champ.damageType})`
}

function formatCompSummaryLine(sideLabel, picks, championsById) {
  const pickedChamps = picks.map((id) => (id ? championsById[id] : null)).filter(Boolean)
  if (pickedChamps.length === 0) {
    return `- **${sideLabel} Comp:** No picks locked`
  }

  const analysis = analyzeTeamComp(pickedChamps)
  const { damage, traits, insights } = analysis
  const damageParts = [
    `AD ${damage.adCount} (${damage.adPct}%)`,
    damage.mixedCount > 0 ? `Mixed ${damage.mixedCount} (${damage.mixedPct}%)` : null,
    `AP ${damage.apCount} (${damage.apPct}%)`,
  ].filter(Boolean)

  const traitSummary = `Frontline: ${traits.frontline}, Engage/CC: ${traits.engage}, Poke: ${traits.poke}, Scaling: ${traits.scaling}, Utility: ${traits.utility}`
  const insightText =
    insights.length > 0
      ? ` | ${insights.map((i) => i.message).join('; ')}`
      : ''

  return `- **${sideLabel} Comp:** ${damageParts.join(', ')} | ${traitSummary}${insightText}`
}

/**
 * Format the current game and any completed series games as clean Markdown.
 */
export function generateDraftMarkdown({
  seriesFormat,
  fearlessEnabled,
  isBotMode,
  games,
  championsById,
}) {
  const fearlessLabel = seriesFormat === 'BO1' ? 'N/A (BO1)' : fearlessEnabled ? 'ON' : 'OFF'
  const modeLabel = isBotMode ? 'vs Bot (Red)' : 'PvP (Manual)'

  const lines = [
    '# League of Legends Draft Summary',
    `- **Format:** ${seriesFormat} | **Fearless Draft:** ${fearlessLabel} | **Mode:** ${modeLabel}`,
  ]

  if (games.length === 0) {
    lines.push('', '_No bans or picks locked yet._')
    return lines.join('\n')
  }

  for (const game of games) {
    const statusSuffix = game.inProgress ? ' (In Progress)' : ''
    const blueBanNames = game.blueBans.map((id) => resolveChampName(id, championsById)).join(', ')
    const redBanNames = game.redBans.map((id) => resolveChampName(id, championsById)).join(', ')

    lines.push(
      '',
      `## Game ${game.gameNumber}${statusSuffix}`,
      `- **Blue Bans:** ${blueBanNames}`,
      `- **Red Bans:** ${redBanNames}`,
      '',
      '| Slot | Blue Side | Red Side |',
      '| :--- | :--- | :--- |',
    )

    for (let i = 0; i < 5; i += 1) {
      const blueCell = formatPickCell(game.bluePicks[i], championsById)
      const redCell = formatPickCell(game.redPicks[i], championsById)
      lines.push(`| Pick ${i + 1} | ${blueCell} | ${redCell} |`)
    }

    lines.push(
      '',
      formatCompSummaryLine('Blue', game.bluePicks, championsById),
      formatCompSummaryLine('Red', game.redPicks, championsById),
    )
  }

  return lines.join('\n')
}

/**
 * Generate a structured JSON export for the drafted game or series.
 */
export function generateDraftJson({
  seriesFormat,
  fearlessEnabled,
  isBotMode,
  games,
  championsById,
}) {
  const resolveList = (ids) =>
    ids.map((id) => {
      if (!id) return null
      const champ = championsById[id]
      return champ
        ? { id: champ.id, name: champ.name, roles: champ.roles, damageType: champ.damageType }
        : { id, name: id }
    })

  const payload = {
    seriesFormat,
    fearlessEnabled: seriesFormat === 'BO1' ? false : fearlessEnabled,
    mode: isBotMode ? 'vs-bot-red' : 'pvp-manual',
    exportedAt: new Date().toISOString(),
    games: games.map((game) => {
      const blueChamps = game.bluePicks.map((id) => (id ? championsById[id] : null)).filter(Boolean)
      const redChamps = game.redPicks.map((id) => (id ? championsById[id] : null)).filter(Boolean)
      return {
        gameNumber: game.gameNumber,
        inProgress: Boolean(game.inProgress),
        blueBans: resolveList(game.blueBans),
        redBans: resolveList(game.redBans),
        bluePicks: resolveList(game.bluePicks),
        redPicks: resolveList(game.redPicks),
        compAnalysis: {
          blue: analyzeTeamComp(blueChamps),
          red: analyzeTeamComp(redChamps),
        },
      }
    }),
  }

  return JSON.stringify(payload, null, 2)
}
