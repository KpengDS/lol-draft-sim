import { TOTAL_DRAFT_STEPS } from '../logic/draftEngine.js'
import ChampionAvatar from './ChampionAvatar.jsx'

const SIDE_THEMES = {
  blue: {
    title: 'Blue Side',
    prefix: 'B',
    headerBg: 'bg-sky-500/10 border-sky-500/30',
    titleText: 'text-sky-400',
    activeBanner:
      'border-sky-500/60 bg-gradient-to-r from-sky-950/80 via-[#0e1729] to-slate-900/90 shadow-[0_0_24px_-6px_rgba(56,189,248,0.35)]',
    activeBadge: 'bg-sky-500/20 text-sky-300 border-sky-400/40',
    activeSlot:
      'border-sky-400 bg-sky-500/15 ring-2 ring-sky-400/40 shadow-[0_0_16px_-4px_rgba(56,189,248,0.45)]',
    filledPick: 'border-sky-500/30 bg-sky-950/20',
    accentDot: 'bg-sky-400',
  },
  red: {
    title: 'Red Side',
    prefix: 'R',
    headerBg: 'bg-rose-500/10 border-rose-500/30',
    titleText: 'text-rose-400',
    activeBanner:
      'border-rose-500/60 bg-gradient-to-r from-slate-900/90 via-[#1f1018] to-rose-950/80 shadow-[0_0_24px_-6px_rgba(244,63,94,0.35)]',
    activeBadge: 'bg-rose-500/20 text-rose-300 border-rose-400/40',
    activeSlot:
      'border-rose-400 bg-rose-500/15 ring-2 ring-rose-400/40 shadow-[0_0_16px_-4px_rgba(244,63,94,0.45)]',
    filledPick: 'border-rose-500/30 bg-rose-950/20',
    accentDot: 'bg-rose-400',
  },
}

const DAMAGE_BADGE = {
  AD: 'text-orange-300 bg-orange-500/15 border-orange-500/30',
  AP: 'text-indigo-300 bg-indigo-500/15 border-indigo-500/30',
  Mixed: 'text-emerald-300 bg-emerald-500/15 border-emerald-500/30',
}

function TurnBanner({
  currentTurn,
  currentStep,
  currentGame,
  maxGames,
  fearlessEnabled,
  isBotTurn,
  onNextGame,
  onResetSeries,
}) {
  const hasNextGame = currentGame < maxGames

  if (!currentTurn) {
    return (
      <div className="flex flex-col items-center justify-between gap-3 rounded-xl border border-amber-500/40 bg-gradient-to-r from-slate-900 via-[#141a29] to-slate-900 px-5 py-3.5 sm:flex-row">
        <div className="flex flex-wrap items-center justify-center gap-3">
          <span className="h-2.5 w-2.5 rounded-full bg-amber-400" />
          <span className="rounded border border-amber-500/30 bg-amber-500/10 px-2 py-0.5 text-[11px] font-bold uppercase tracking-wider text-amber-300">
            Game {currentGame} / {maxGames}
          </span>
          <h2 className="text-base font-extrabold tracking-wide text-white sm:text-lg">
            {hasNextGame
              ? `GAME ${currentGame} COMPLETE`
              : `SERIES COMPLETE — ALL ${maxGames} GAME${maxGames > 1 ? 'S' : ''} DRAFTED`}
          </h2>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {hasNextGame && (
            <button
              type="button"
              onClick={onNextGame}
              className="rounded-lg bg-amber-400 px-4 py-2 text-xs font-extrabold uppercase tracking-wider text-slate-950 transition hover:bg-amber-300 shadow-[0_0_20px_-4px_rgba(251,191,36,0.45)]"
            >
              Next Game (Game {currentGame + 1}) &rarr;
            </button>
          )}
          <button
            type="button"
            onClick={onResetSeries}
            className="rounded-lg border border-slate-700 bg-slate-900 px-3.5 py-2 text-xs font-semibold text-slate-200 transition hover:border-slate-500 hover:bg-slate-800"
          >
            Reset Series
          </button>
        </div>
      </div>
    )
  }

  const theme = SIDE_THEMES[currentTurn.side]

  return (
    <div
      className={`flex flex-col items-center justify-between gap-2 rounded-xl border px-5 py-3.5 transition-all sm:flex-row ${theme.activeBanner}`}
    >
      <div className="flex flex-wrap items-center justify-center gap-2.5">
        <span className={`h-2.5 w-2.5 animate-pulse rounded-full ${theme.accentDot}`} />
        {maxGames > 1 && (
          <span className="rounded border border-slate-700 bg-slate-900/80 px-2 py-0.5 text-[11px] font-bold uppercase tracking-wider text-slate-200">
            Game {currentGame} / {maxGames}
          </span>
        )}
        <span
          className={`rounded border px-2 py-0.5 text-[11px] font-bold uppercase tracking-wider ${theme.activeBadge}`}
        >
          {currentTurn.phase}
        </span>
        <h2 className="text-base font-extrabold tracking-wide text-white sm:text-lg">
          {currentTurn.label}
        </h2>
        {isBotTurn && (
          <span className="inline-flex items-center gap-1.5 rounded-full border border-rose-400/40 bg-rose-500/15 px-2.5 py-0.5 text-[11px] font-semibold text-rose-200">
            <span className="h-1.5 w-1.5 animate-ping rounded-full bg-rose-400" />
            Bot thinking...
          </span>
        )}
      </div>
      <div className="flex items-center gap-2 text-xs font-semibold text-slate-300">
        {fearlessEnabled && maxGames > 1 && (
          <span className="rounded border border-purple-500/40 bg-purple-500/15 px-2 py-0.5 text-[11px] font-bold text-purple-300">
            Fearless ON
          </span>
        )}
        <span>
          Step {currentStep + 1} / {TOTAL_DRAFT_STEPS}
        </span>
      </div>
    </div>
  )
}

function BanSlotsRow({ bans, side, currentTurn, championsById, selectedChampion }) {
  const theme = SIDE_THEMES[side]

  return (
    <div>
      <div className="mb-2 flex items-center justify-between text-[11px] font-semibold uppercase tracking-wider text-slate-400">
        <span>Bans</span>
        <span>{bans.filter(Boolean).length} / 5</span>
      </div>
      <div className="grid grid-cols-5 gap-2">
        {bans.map((champId, idx) => {
          const champ = champId ? championsById[champId] : null
          const isActive =
            currentTurn?.side === side &&
            currentTurn?.action === 'ban' &&
            currentTurn?.slotIndex === idx
          const previewChamp = !champ && isActive ? selectedChampion : null
          const displayChamp = champ ?? previewChamp

          return (
            <div
              key={`${side}-ban-${idx}`}
              title={displayChamp ? `Ban ${idx + 1}: ${displayChamp.name}` : `${theme.prefix} Ban ${idx + 1}`}
              className={`relative flex aspect-square items-center justify-center overflow-hidden rounded-lg border transition-all ${
                isActive
                  ? theme.activeSlot
                  : champ
                    ? 'border-slate-700 bg-slate-900'
                    : 'border-slate-800 bg-slate-950/70'
              }`}
            >
              {displayChamp ? (
                <>
                  <ChampionAvatar
                    champion={displayChamp}
                    size="sm"
                    dimmed={Boolean(champ)}
                    className="!h-full !w-full !rounded-none !border-0"
                  />
                  {champ && (
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0 flex items-center justify-center bg-slate-950/35"
                    >
                      <div className="h-[2px] w-[125%] -rotate-45 bg-rose-500/85 shadow" />
                    </div>
                  )}
                  {previewChamp && (
                    <span className="absolute bottom-0.5 right-0.5 rounded bg-slate-950/85 px-1 text-[9px] font-bold uppercase text-amber-300">
                      ?
                    </span>
                  )}
                </>
              ) : (
                <span className="text-[10px] font-bold text-slate-600">
                  {theme.prefix}B{idx + 1}
                </span>
              )}
            </div>
          )
        })}
      </div>
    </div>
  )
}

function PickSlotsList({
  picks,
  side,
  currentTurn,
  championsById,
  selectedChampion,
  isBotTurn,
}) {
  const theme = SIDE_THEMES[side]

  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-center justify-between text-[11px] font-semibold uppercase tracking-wider text-slate-400">
        <span>Picks</span>
        <span>{picks.filter(Boolean).length} / 5</span>
      </div>
      {picks.map((champId, idx) => {
        const champ = champId ? championsById[champId] : null
        const isActive =
          currentTurn?.side === side &&
          currentTurn?.action === 'pick' &&
          currentTurn?.slotIndex === idx
        const previewChamp = !champ && isActive && !isBotTurn ? selectedChampion : null
        const displayChamp = champ ?? previewChamp

        return (
          <div
            key={`${side}-pick-${idx}`}
            className={`flex items-center gap-3 rounded-lg border px-3 py-2 transition-all ${
              isActive
                ? theme.activeSlot
                : champ
                  ? theme.filledPick
                  : 'border-slate-800/90 bg-slate-950/60'
            }`}
          >
            <div className="relative">
              {displayChamp ? (
                <ChampionAvatar
                  champion={displayChamp}
                  size="md"
                  className={previewChamp ? 'opacity-75 ring-1 ring-amber-400/60' : ''}
                />
              ) : (
                <div className="flex h-12 w-12 items-center justify-center rounded-md border border-dashed border-slate-700 bg-slate-900/70 text-xs font-bold text-slate-600">
                  {theme.prefix}{idx + 1}
                </div>
              )}
            </div>

            <div className="min-w-0 flex-1">
              {displayChamp ? (
                <>
                  <div className="flex items-center gap-2">
                    <span className="truncate text-sm font-bold text-white">
                      {displayChamp.name}
                    </span>
                    {previewChamp && (
                      <span className="rounded bg-amber-500/20 px-1.5 py-0.5 text-[10px] font-semibold uppercase text-amber-300">
                        Pending
                      </span>
                    )}
                  </div>
                  <div className="mt-1 flex items-center gap-1.5">
                    <span
                      className={`rounded border px-1.5 py-0.2 text-[10px] font-semibold ${
                        DAMAGE_BADGE[displayChamp.damageType] ?? 'text-slate-300 border-slate-700'
                      }`}
                    >
                      {displayChamp.damageType}
                    </span>
                    <span className="truncate text-[11px] text-slate-400">
                      {displayChamp.roles.join(' / ')}
                    </span>
                  </div>
                </>
              ) : (
                <div className="flex flex-col">
                  <span className="text-xs font-semibold text-slate-500">
                    {isActive
                      ? isBotTurn && side === 'red'
                        ? 'Bot thinking...'
                        : 'Selecting Champion...'
                      : `Pick ${idx + 1}`}
                  </span>
                  <span className="text-[11px] text-slate-600">
                    {isActive ? 'Choose from pool' : 'Empty slot'}
                  </span>
                </div>
              )}
            </div>
          </div>
        )
      })}
    </div>
  )
}

function TeamPanel({
  side,
  bans,
  picks,
  currentTurn,
  championsById,
  selectedChampion,
  isBotMode,
  isBotTurn,
}) {
  const theme = SIDE_THEMES[side]
  const isTurn = currentTurn?.side === side

  return (
    <section
      aria-label={theme.title}
      className="flex flex-col gap-4 rounded-xl border border-slate-800/90 bg-[#0d1322] p-4 shadow-lg"
    >
      <div className={`flex items-center justify-between rounded-lg border px-3 py-2 ${theme.headerBg}`}>
        <div className="flex items-center gap-2">
          <span className={`h-2 w-2 rounded-full ${theme.accentDot}`} />
          <h3 className={`text-sm font-extrabold uppercase tracking-wider ${theme.titleText}`}>
            {theme.title}
          </h3>
          {side === 'red' && isBotMode && (
            <span className="rounded border border-rose-500/30 bg-rose-950/60 px-1.5 py-0.5 text-[10px] font-bold uppercase text-rose-300">
              Bot
            </span>
          )}
        </div>
        {isTurn && (
          <span className={`rounded border px-2 py-0.5 text-[10px] font-bold uppercase ${theme.activeBadge}`}>
            {side === 'red' && isBotTurn ? 'Thinking...' : `${currentTurn.action}ing`}
          </span>
        )}
      </div>

      <BanSlotsRow
        bans={bans}
        side={side}
        currentTurn={currentTurn}
        championsById={championsById}
        selectedChampion={isBotTurn ? null : selectedChampion}
      />

      <PickSlotsList
        picks={picks}
        side={side}
        currentTurn={currentTurn}
        championsById={championsById}
        selectedChampion={selectedChampion}
        isBotTurn={isBotTurn}
      />
    </section>
  )
}

export default function DraftBoard({
  draftState,
  currentTurn,
  championsById,
  selectedChampion,
  currentGame = 1,
  maxGames = 1,
  fearlessEnabled = false,
  isBotMode = false,
  isBotTurn = false,
  onNextGame,
  onResetSeries,
  children,
}) {
  return (
    <div className="flex flex-col gap-4">
      <TurnBanner
        currentTurn={currentTurn}
        currentStep={draftState.currentStep}
        currentGame={currentGame}
        maxGames={maxGames}
        fearlessEnabled={fearlessEnabled}
        isBotTurn={isBotTurn}
        onNextGame={onNextGame}
        onResetSeries={onResetSeries}
      />

      <div className="grid grid-cols-1 items-start gap-4 lg:grid-cols-[270px_minmax(0,1fr)_270px] xl:grid-cols-[300px_minmax(0,1fr)_300px]">
        <TeamPanel
          side="blue"
          bans={draftState.blueBans}
          picks={draftState.bluePicks}
          currentTurn={currentTurn}
          championsById={championsById}
          selectedChampion={selectedChampion}
          isBotMode={isBotMode}
          isBotTurn={isBotTurn}
        />

        <div className="min-w-0">{children}</div>

        <TeamPanel
          side="red"
          bans={draftState.redBans}
          picks={draftState.redPicks}
          currentTurn={currentTurn}
          championsById={championsById}
          selectedChampion={selectedChampion}
          isBotMode={isBotMode}
          isBotTurn={isBotTurn}
        />
      </div>
    </div>
  )
}
