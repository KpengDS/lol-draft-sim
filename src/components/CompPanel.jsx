import { useMemo } from 'react'
import { TRAIT_DEFINITIONS, analyzeTeamComp } from '../logic/compAnalyzer.js'

const SIDE_STYLE = {
  blue: {
    label: 'Blue Team Comp',
    border: 'border-sky-500/25',
    titleText: 'text-sky-400',
    dot: 'bg-sky-400',
    roleActive: 'border-sky-400/50 bg-sky-500/15 text-sky-200',
  },
  red: {
    label: 'Red Team Comp',
    border: 'border-rose-500/25',
    titleText: 'text-rose-400',
    dot: 'bg-rose-400',
    roleActive: 'border-rose-400/50 bg-rose-500/15 text-rose-200',
  },
}

const ROLE_SHORT = {
  Top: 'TOP',
  Jungle: 'JGL',
  Mid: 'MID',
  Bot: 'BOT',
  Support: 'SUP',
}

function TeamAnalysisCard({ side, picks, championsById }) {
  const theme = SIDE_STYLE[side]

  const analysis = useMemo(() => {
    const pickedChamps = picks.map((id) => (id ? championsById[id] : null))
    return analyzeTeamComp(pickedChamps)
  }, [picks, championsById])

  const { total, damage, traits, roleCoverage, insights } = analysis

  return (
    <div
      className={`flex flex-col gap-3.5 rounded-xl border bg-[#0d1322] p-4 shadow-lg ${theme.border}`}
    >
      {/* Header & Role Coverage */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className={`h-2 w-2 rounded-full ${theme.dot}`} />
          <h3 className={`text-xs font-extrabold uppercase tracking-wider ${theme.titleText}`}>
            {theme.label}
          </h3>
          <span className="text-[11px] font-semibold text-slate-400">
            ({total}/5)
          </span>
        </div>

        <div className="flex items-center gap-1" aria-label="Role coverage">
          {roleCoverage.roles.map((role) => {
            const covered = roleCoverage.coveredRoles.has(role)
            return (
              <span
                key={role}
                title={covered ? `${role}: Covered` : `${role}: Open`}
                className={`rounded border px-1.5 py-0.5 text-[10px] font-bold tracking-wider transition ${
                  covered
                    ? theme.roleActive
                    : 'border-slate-800 bg-slate-950/70 text-slate-600'
                }`}
              >
                {ROLE_SHORT[role]}
              </span>
            )
          })}
        </div>
      </div>

      {/* AD / Mixed / AP Stacked Bar */}
      <div className="flex flex-col gap-1.5">
        <div className="flex items-center justify-between text-[11px]">
          <span className="font-semibold uppercase tracking-wider text-slate-400">
            Damage Split
          </span>
          {total > 0 ? (
            <div className="flex items-center gap-2.5 font-semibold">
              <span className="text-orange-300">
                AD {damage.adCount} ({damage.adPct}%)
              </span>
              {damage.mixedCount > 0 && (
                <span className="text-emerald-300">
                  Mix {damage.mixedCount} ({damage.mixedPct}%)
                </span>
              )}
              <span className="text-indigo-300">
                AP {damage.apCount} ({damage.apPct}%)
              </span>
            </div>
          ) : (
            <span className="text-slate-500">No picks yet</span>
          )}
        </div>

        <div
          className="flex h-2.5 w-full overflow-hidden rounded-full border border-slate-800 bg-slate-950"
          role="img"
          aria-label={`Damage split: ${damage.adPct}% AD, ${damage.mixedPct}% Mixed, ${damage.apPct}% AP`}
        >
          {total > 0 && (
            <>
              {damage.adPct > 0 && (
                <div
                  style={{ width: `${damage.adPct}%` }}
                  className="bg-orange-400 transition-all duration-300"
                />
              )}
              {damage.mixedPct > 0 && (
                <div
                  style={{ width: `${damage.mixedPct}%` }}
                  className="bg-emerald-400 transition-all duration-300"
                />
              )}
              {damage.apPct > 0 && (
                <div
                  style={{ width: `${damage.apPct}%` }}
                  className="bg-indigo-400 transition-all duration-300"
                />
              )}
            </>
          )}
        </div>
      </div>

      {/* Composition Traits */}
      <div className="flex flex-wrap gap-1.5">
        {TRAIT_DEFINITIONS.map((def) => {
          const count = traits[def.key]
          return (
            <div
              key={def.key}
              className={`flex items-center gap-1.5 rounded-md border px-2 py-1 text-[11px] font-semibold transition ${
                count > 0
                  ? 'border-slate-700 bg-slate-900 text-slate-200'
                  : 'border-slate-800/70 bg-slate-950/60 text-slate-500'
              }`}
            >
              <span>{def.label}</span>
              <span
                className={`rounded px-1 text-[10px] font-bold ${
                  count > 0
                    ? 'bg-slate-800 text-amber-300'
                    : 'bg-slate-900 text-slate-600'
                }`}
              >
                {count}
              </span>
            </div>
          )
        })}
      </div>

      {/* Actionable Insights / Warnings */}
      <div className="border-t border-slate-800/80 pt-2.5">
        {total < 3 ? (
          <p className="text-[11px] text-slate-500">
            Pick {3 - total} more champion{3 - total > 1 ? 's' : ''} to unlock comp insights.
          </p>
        ) : (
          <div className="flex flex-wrap gap-1.5">
            {insights.map((item) => (
              <span
                key={item.message}
                className={`inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1 text-[11px] font-semibold ${
                  item.type === 'warning'
                    ? 'border-amber-500/40 bg-amber-500/10 text-amber-200'
                    : 'border-emerald-500/40 bg-emerald-500/10 text-emerald-300'
                }`}
              >
                <span
                  aria-hidden="true"
                  className={`h-1.5 w-1.5 rounded-full ${
                    item.type === 'warning' ? 'bg-amber-400' : 'bg-emerald-400'
                  }`}
                />
                {item.message}
              </span>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

export default function CompPanel({ draftState, championsById }) {
  return (
    <section aria-label="Team Composition Analyzer" className="flex flex-col gap-2">
      <div className="flex items-center justify-between px-1">
        <h2 className="text-xs font-extrabold uppercase tracking-widest text-slate-400">
          Live Team Comp Analyzer
        </h2>
        <span className="text-[11px] text-slate-500">
          Updates automatically as champions are locked
        </span>
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <TeamAnalysisCard
          side="blue"
          picks={draftState.bluePicks}
          championsById={championsById}
        />
        <TeamAnalysisCard
          side="red"
          picks={draftState.redPicks}
          championsById={championsById}
        />
      </div>
    </section>
  )
}
