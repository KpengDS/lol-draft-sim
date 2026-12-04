import { useMemo, useState } from 'react'
import ChampionAvatar from './ChampionAvatar.jsx'

const ROLE_TABS = ['All', 'Top', 'Jungle', 'Mid', 'Bot', 'Support']

function getLockButtonStyle(currentTurn, disabled) {
  if (disabled || !currentTurn) {
    return 'bg-slate-800 text-slate-500 border-slate-700 cursor-not-allowed'
  }
  if (currentTurn.action === 'ban') {
    return 'bg-amber-400 text-slate-950 border-amber-300 hover:bg-amber-300 shadow-[0_0_20px_-4px_rgba(251,191,36,0.45)]'
  }
  if (currentTurn.side === 'blue') {
    return 'bg-sky-400 text-slate-950 border-sky-300 hover:bg-sky-300 shadow-[0_0_20px_-4px_rgba(56,189,248,0.45)]'
  }
  return 'bg-rose-500 text-white border-rose-400 hover:bg-rose-400 shadow-[0_0_20px_-4px_rgba(244,63,94,0.45)]'
}

export default function ChampionGrid({
  champions,
  unavailableIds,
  selectedChampion,
  currentTurn,
  onSelectChampion,
  onLockIn,
}) {
  const [searchQuery, setSearchQuery] = useState('')
  const [activeRole, setActiveRole] = useState('All')

  const filteredChampions = useMemo(() => {
    const query = searchQuery.trim().toLowerCase()
    return champions.filter((champ) => {
      const matchesRole = activeRole === 'All' || champ.roles.includes(activeRole)
      const matchesSearch = !query || champ.name.toLowerCase().includes(query)
      return matchesRole && matchesSearch
    })
  }, [champions, activeRole, searchQuery])

  const isDraftDone = !currentTurn
  const isSelectedUnavailable =
    selectedChampion && unavailableIds.has(selectedChampion.id)
  const canLockIn = Boolean(currentTurn && selectedChampion && !isSelectedUnavailable)

  const lockButtonLabel = isDraftDone
    ? 'Draft Complete'
    : selectedChampion
      ? `Lock In ${currentTurn.action === 'ban' ? 'Ban' : 'Pick'}: ${selectedChampion.name}`
      : `Select a Champion to ${currentTurn.action === 'ban' ? 'Ban' : 'Pick'}`

  return (
    <section
      aria-label="Champion Pool"
      className="flex flex-col rounded-xl border border-slate-800/90 bg-[#0d1322] shadow-lg"
    >
      {/* Search & Role Filter Header */}
      <div className="flex flex-col gap-3 border-b border-slate-800/90 p-4">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <div className="relative flex-1">
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search champions..."
              aria-label="Search champions"
              className="w-full rounded-lg border border-slate-700/80 bg-slate-950/90 px-3.5 py-2 pr-9 text-sm text-slate-100 placeholder-slate-500 outline-none transition focus:border-sky-400 focus:ring-1 focus:ring-sky-400/40"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                aria-label="Clear search"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded px-1.5 py-0.5 text-xs font-bold text-slate-400 hover:bg-slate-800 hover:text-white"
              >
                &times;
              </button>
            )}
          </div>
          <span className="shrink-0 text-xs font-medium text-slate-400">
            {filteredChampions.length} / {champions.length} shown
          </span>
        </div>

        <div className="flex flex-wrap gap-1.5" role="tablist" aria-label="Filter by role">
          {ROLE_TABS.map((role) => {
            const isActive = activeRole === role
            return (
              <button
                key={role}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => setActiveRole(role)}
                className={`rounded-md border px-3 py-1.5 text-xs font-semibold transition ${
                  isActive
                    ? 'border-amber-400/60 bg-amber-400/15 text-amber-300'
                    : 'border-slate-800 bg-slate-900/80 text-slate-400 hover:border-slate-700 hover:text-slate-200'
                }`}
              >
                {role}
              </button>
            )
          })}
        </div>
      </div>

      {/* Champion Grid */}
      <div className="max-h-[460px] overflow-y-auto p-4 lg:max-h-[520px]">
        {filteredChampions.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-12 text-center">
            <p className="text-sm font-semibold text-slate-300">
              No champions match your filter.
            </p>
            <button
              type="button"
              onClick={() => {
                setSearchQuery('')
                setActiveRole('All')
              }}
              className="mt-3 rounded-md border border-slate-700 bg-slate-900 px-3 py-1.5 text-xs font-semibold text-slate-200 transition hover:border-slate-500 hover:text-white"
            >
              Reset filters
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-4 gap-2 sm:grid-cols-5 md:grid-cols-6 lg:grid-cols-5 xl:grid-cols-6">
            {filteredChampions.map((champ) => {
              const isUnavailable = unavailableIds.has(champ.id)
              const isSelected = selectedChampion?.id === champ.id
              const disabled = isUnavailable || isDraftDone

              return (
                <button
                  key={champ.id}
                  type="button"
                  disabled={disabled}
                  onClick={() => onSelectChampion(champ)}
                  onDoubleClick={() => {
                    if (!disabled) {
                      onLockIn(champ)
                    }
                  }}
                  title={
                    isUnavailable
                      ? `${champ.name} (Unavailable)`
                      : `${champ.name} — ${champ.roles.join('/')} (${champ.damageType})`
                  }
                  className={`group flex flex-col items-center gap-1.5 rounded-lg border p-2 text-center transition ${
                    isUnavailable
                      ? 'cursor-not-allowed border-slate-800/50 bg-slate-950/50 opacity-35 grayscale'
                      : isDraftDone
                        ? 'cursor-default border-slate-800/80 bg-slate-900/40 opacity-75'
                        : isSelected
                          ? 'border-amber-400 bg-amber-400/15 ring-2 ring-amber-400/40'
                          : 'border-slate-800/90 bg-slate-900/60 hover:border-slate-600 hover:bg-slate-800/80'
                  }`}
                >
                  <ChampionAvatar
                    champion={champ}
                    size="lg"
                    className={
                      isSelected
                        ? 'border-amber-400'
                        : 'group-hover:border-slate-500'
                    }
                  />
                  <span
                    className={`w-full truncate text-[11px] font-semibold ${
                      isSelected ? 'text-amber-300' : 'text-slate-200'
                    }`}
                  >
                    {champ.name}
                  </span>
                </button>
              )
            })}
          </div>
        )}
      </div>

      {/* Lock In Action Bar */}
      <div className="flex flex-col gap-3 border-t border-slate-800/90 bg-[#0b101d] p-4 sm:flex-row sm:items-center sm:justify-between rounded-b-xl">
        <div className="flex min-w-0 items-center gap-3">
          {selectedChampion && !isDraftDone ? (
            <>
              <ChampionAvatar champion={selectedChampion} size="sm" />
              <div className="min-w-0">
                <p className="truncate text-sm font-bold text-white">
                  {selectedChampion.name}
                </p>
                <p className="truncate text-xs text-slate-400">
                  {selectedChampion.roles.join(' / ')} &bull; {selectedChampion.damageType}
                </p>
              </div>
            </>
          ) : (
            <p className="text-xs text-slate-400">
              {isDraftDone
                ? 'Use Undo to adjust picks or Reset Game to start a new draft.'
                : 'Click a champion to preview, then Lock In (or double-click).'}
            </p>
          )}
        </div>

        <button
          type="button"
          disabled={!canLockIn}
          onClick={() => canLockIn && onLockIn(selectedChampion)}
          className={`shrink-0 rounded-lg border px-5 py-2.5 text-sm font-extrabold tracking-wide transition ${getLockButtonStyle(
            currentTurn,
            !canLockIn,
          )}`}
        >
          {lockButtonLabel}
        </button>
      </div>
    </section>
  )
}
