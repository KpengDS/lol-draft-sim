import { useMemo, useState } from 'react'
import ChampionGrid from './components/ChampionGrid.jsx'
import DraftBoard from './components/DraftBoard.jsx'
import champions from './data/champions.json'
import {
  createInitialDraftState,
  getCurrentTurn,
  getUnavailableChampionIds,
  lockInChampion,
  resetDraftState,
  undoDraftStep,
} from './logic/draftEngine.js'

const BASE_URL = import.meta.env.BASE_URL

export default function App() {
  const [draftState, setDraftState] = useState(createInitialDraftState)
  const [selectedChampionId, setSelectedChampionId] = useState(null)

  const championsById = useMemo(
    () => Object.fromEntries(champions.map((champ) => [champ.id, champ])),
    [],
  )

  const currentTurn = getCurrentTurn(draftState)
  const unavailableIds = useMemo(
    () => getUnavailableChampionIds(draftState),
    [draftState],
  )

  const selectedChampion =
    selectedChampionId && !unavailableIds.has(selectedChampionId)
      ? (championsById[selectedChampionId] ?? null)
      : null

  const canUndo = draftState.history.length > 0

  function handleSelectChampion(champion) {
    setSelectedChampionId((prevId) =>
      prevId === champion.id ? null : champion.id,
    )
  }

  function handleLockIn(champion) {
    if (!champion) return
    setDraftState((prev) => lockInChampion(prev, champion.id))
    setSelectedChampionId(null)
  }

  function handleUndo() {
    setDraftState((prev) => undoDraftStep(prev))
    setSelectedChampionId(null)
  }

  function handleReset() {
    setDraftState(resetDraftState())
    setSelectedChampionId(null)
  }

  return (
    <div className="min-h-screen bg-[#090d16] text-slate-100 flex flex-col">
      <header className="border-b border-slate-800/90 bg-[#0d1322]/95 backdrop-blur">
        <div className="mx-auto flex max-w-[1440px] flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <div className="flex items-center gap-3">
            <a
              href={BASE_URL}
              className="text-sm font-medium text-slate-400 transition hover:text-white"
            >
              &larr; Docs
            </a>
            <span className="text-slate-700">|</span>
            <h1 className="text-base font-extrabold tracking-tight text-amber-400 sm:text-lg">
              LoL Draft Simulator
            </h1>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={!canUndo}
              onClick={handleUndo}
              className="rounded-lg border border-slate-700 bg-slate-900 px-3.5 py-1.5 text-xs font-semibold text-slate-200 transition hover:border-slate-500 hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-40"
            >
              Undo
            </button>
            <button
              type="button"
              onClick={handleReset}
              className="rounded-lg border border-rose-500/40 bg-rose-500/10 px-3.5 py-1.5 text-xs font-semibold text-rose-300 transition hover:border-rose-400/70 hover:bg-rose-500/20"
            >
              Reset Game
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto w-full max-w-[1440px] flex-1 px-4 py-5 sm:px-6">
        <DraftBoard
          draftState={draftState}
          currentTurn={currentTurn}
          championsById={championsById}
          selectedChampion={selectedChampion}
        >
          <ChampionGrid
            champions={champions}
            unavailableIds={unavailableIds}
            selectedChampion={selectedChampion}
            currentTurn={currentTurn}
            onSelectChampion={handleSelectChampion}
            onLockIn={handleLockIn}
          />
        </DraftBoard>
      </main>
    </div>
  )
}
