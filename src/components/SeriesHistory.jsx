import ChampionAvatar from './ChampionAvatar.jsx'

export default function SeriesHistory({
  completedGames,
  championsById,
  fearlessEnabled,
}) {
  if (completedGames.length === 0) return null

  return (
    <section
      aria-label="Series History"
      className="rounded-xl border border-slate-800/90 bg-[#0d1322] p-4 shadow-lg"
    >
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <h3 className="text-xs font-extrabold uppercase tracking-wider text-slate-200">
            Series History
          </h3>
          <span className="rounded border border-slate-700 bg-slate-900 px-2 py-0.5 text-[11px] font-semibold text-slate-400">
            {completedGames.length} Completed Game{completedGames.length > 1 ? 's' : ''}
          </span>
        </div>
        {fearlessEnabled && (
          <span className="text-[11px] font-medium text-purple-300">
            All picks below are Fearless-locked for remaining games
          </span>
        )}
      </div>

      <div className="grid grid-cols-1 gap-2.5 md:grid-cols-2">
        {completedGames.map((game) => (
          <div
            key={game.gameNumber}
            className="flex flex-col gap-2 rounded-lg border border-slate-800 bg-slate-950/70 px-3 py-2.5 sm:flex-row sm:items-center sm:justify-between"
          >
            <span className="shrink-0 text-xs font-bold uppercase tracking-wider text-amber-300">
              Game {game.gameNumber}
            </span>

            <div className="flex flex-wrap items-center gap-3">
              <div className="flex items-center gap-1">
                <span className="mr-1 text-[10px] font-bold uppercase text-sky-400">
                  Blue
                </span>
                {game.bluePicks.map((champId, idx) => {
                  const champ = champId ? championsById[champId] : null
                  return champ ? (
                    <div key={`g${game.gameNumber}-b-${idx}`} title={champ.name}>
                      <ChampionAvatar champion={champ} size="xs" />
                    </div>
                  ) : null
                })}
              </div>

              <span className="text-xs font-semibold text-slate-600">vs</span>

              <div className="flex items-center gap-1">
                <span className="mr-1 text-[10px] font-bold uppercase text-rose-400">
                  Red
                </span>
                {game.redPicks.map((champId, idx) => {
                  const champ = champId ? championsById[champId] : null
                  return champ ? (
                    <div key={`g${game.gameNumber}-r-${idx}`} title={champ.name}>
                      <ChampionAvatar champion={champ} size="xs" />
                    </div>
                  ) : null
                })}
              </div>
            </div>
          </div>
        ))}
      </div>
    </section>
  )
}
