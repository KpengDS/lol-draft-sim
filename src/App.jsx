import { useEffect, useMemo, useState } from 'react'
import ChampionGrid from './components/ChampionGrid.jsx'
import CompPanel from './components/CompPanel.jsx'
import DraftBoard from './components/DraftBoard.jsx'
import ExportModal from './components/ExportModal.jsx'
import SeriesHistory from './components/SeriesHistory.jsx'
import champions from './data/champions.json'
import { chooseBotChampion } from './logic/botAi.js'
import {
  SERIES_FORMATS,
  createInitialDraftState,
  getCurrentTurn,
  getFearlessLockedIds,
  getMaxGames,
  getUnavailableChampionIds,
  isDraftComplete,
  lockInChampion,
  resetDraftState,
  undoDraftStep,
  undoToSide,
} from './logic/draftEngine.js'
import { hasAnyDraftAction } from './logic/exportDraft.js'

const BASE_URL = import.meta.env.BASE_URL
const FORMAT_KEYS = Object.keys(SERIES_FORMATS)
const BOT_THINK_DELAY_MS = 600

export default function App() {
  const [seriesFormat, setSeriesFormat] = useState('BO3')
  const [fearlessEnabled, setFearlessEnabled] = useState(true)
  const [isBotMode, setIsBotMode] = useState(false)
  const [currentGame, setCurrentGame] = useState(1)
  const [completedGames, setCompletedGames] = useState([])
  const [draftState, setDraftState] = useState(createInitialDraftState)
  const [selectedChampionId, setSelectedChampionId] = useState(null)
  const [isExportOpen, setIsExportOpen] = useState(false)

  const championsById = useMemo(
    () => Object.fromEntries(champions.map((champ) => [champ.id, champ])),
    [],
  )

  const maxGames = getMaxGames(seriesFormat)
  const currentTurn = getCurrentTurn(draftState)
  const isBotTurn = Boolean(isBotMode && currentTurn?.side === 'red')

  const unavailableIds = useMemo(
    () => getUnavailableChampionIds(draftState),
    [draftState],
  )

  const fearlessLockedIds = useMemo(
    () => getFearlessLockedIds(completedGames, fearlessEnabled),
    [completedGames, fearlessEnabled],
  )

  const selectedChampion =
    selectedChampionId &&
    !unavailableIds.has(selectedChampionId) &&
    !fearlessLockedIds.has(selectedChampionId)
      ? (championsById[selectedChampionId] ?? null)
      : null

  const canUndo = draftState.history.length > 0
  const canExport = hasAnyDraftAction(draftState, completedGames)
  const gameCompleted = isDraftComplete(draftState)

  useEffect(() => {
    if (!isBotTurn) return undefined

    const timerId = window.setTimeout(() => {
      const botPick = chooseBotChampion({
        champions,
        championsById,
        draftState,
        unavailableIds,
        fearlessLockedIds,
        currentTurn,
      })

      if (botPick) {
        setDraftState((prev) =>
          lockInChampion(prev, botPick.id, fearlessLockedIds),
        )
        setSelectedChampionId(null)
      }
    }, BOT_THINK_DELAY_MS)

    return () => window.clearTimeout(timerId)
  }, [
    isBotTurn,
    championsById,
    draftState,
    unavailableIds,
    fearlessLockedIds,
    currentTurn,
  ])

  function handleSelectChampion(champion) {
    if (isBotTurn) return
    setSelectedChampionId((prevId) =>
      prevId === champion.id ? null : champion.id,
    )
  }

  function handleLockIn(champion) {
    if (!champion || isBotTurn) return
    setDraftState((prev) =>
      lockInChampion(prev, champion.id, fearlessLockedIds),
    )
    setSelectedChampionId(null)
  }

  function handleUndo() {
    setDraftState((prev) =>
      isBotMode ? undoToSide(prev, 'blue') : undoDraftStep(prev),
    )
    setSelectedChampionId(null)
  }

  function handleResetGame() {
    setDraftState(resetDraftState())
    setSelectedChampionId(null)
  }

  function handleResetSeries() {
    setCurrentGame(1)
    setCompletedGames([])
    setDraftState(resetDraftState())
    setSelectedChampionId(null)
  }

  function handleSeriesFormatChange(nextFormat) {
    if (nextFormat === seriesFormat) return
    setSeriesFormat(nextFormat)
    setFearlessEnabled(nextFormat !== 'BO1')
    setCurrentGame(1)
    setCompletedGames([])
    setDraftState(resetDraftState())
    setSelectedChampionId(null)
  }

  function handleNextGame() {
    if (!isDraftComplete(draftState) || currentGame >= maxGames) return

    const finishedGame = {
      gameNumber: currentGame,
      blueBans: [...draftState.blueBans],
      redBans: [...draftState.redBans],
      bluePicks: [...draftState.bluePicks],
      redPicks: [...draftState.redPicks],
    }

    setCompletedGames((prev) => [...prev, finishedGame])
    setCurrentGame((prev) => prev + 1)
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

          <div className="flex flex-wrap items-center gap-2.5">
            {/* Series Format Selector */}
            <div
              className="flex items-center rounded-lg border border-slate-800 bg-slate-950 p-0.5"
              role="group"
              aria-label="Series format"
            >
              {FORMAT_KEYS.map((format) => {
                const isActive = seriesFormat === format
                return (
                  <button
                    key={format}
                    type="button"
                    onClick={() => handleSeriesFormatChange(format)}
                    className={`rounded-md px-2.5 py-1 text-xs font-bold transition ${
                      isActive
                        ? 'bg-amber-400 text-slate-950'
                        : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    {format}
                  </button>
                )
              })}
            </div>

            {/* Fearless Draft Toggle */}
            <button
              type="button"
              disabled={maxGames === 1}
              onClick={() => setFearlessEnabled((prev) => !prev)}
              aria-pressed={fearlessEnabled}
              title={
                maxGames === 1
                  ? 'Fearless Draft applies to BO3 and BO5 series'
                  : 'Prevent picking any champion already picked in previous games of this series'
              }
              className={`rounded-lg border px-3 py-1.5 text-xs font-bold transition ${
                maxGames === 1
                  ? 'cursor-not-allowed border-slate-800 bg-slate-900/50 text-slate-600'
                  : fearlessEnabled
                    ? 'border-purple-400/60 bg-purple-500/20 text-purple-200 hover:bg-purple-500/30'
                    : 'border-slate-700 bg-slate-900 text-slate-400 hover:border-slate-500 hover:text-slate-200'
              }`}
            >
              Fearless: {maxGames === 1 ? 'N/A' : fearlessEnabled ? 'ON' : 'OFF'}
            </button>

            {/* PvP vs Bot Mode Toggle */}
            <div
              className="flex items-center rounded-lg border border-slate-800 bg-slate-950 p-0.5"
              role="group"
              aria-label="Draft mode"
            >
              <button
                type="button"
                onClick={() => setIsBotMode(false)}
                className={`rounded-md px-2.5 py-1 text-xs font-semibold transition ${
                  !isBotMode
                    ? 'bg-sky-500/25 text-sky-300'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                PvP (Manual)
              </button>
              <button
                type="button"
                onClick={() => setIsBotMode(true)}
                className={`rounded-md px-2.5 py-1 text-xs font-semibold transition ${
                  isBotMode
                    ? 'bg-rose-500/25 text-rose-300'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                vs Bot (Red)
              </button>
            </div>

            <span className="hidden h-5 w-px bg-slate-800 sm:inline-block" />

            {/* Game / Series Actions */}
            <button
              type="button"
              disabled={!canExport}
              onClick={() => setIsExportOpen(true)}
              className={`rounded-lg border px-3 py-1.5 text-xs font-bold transition disabled:cursor-not-allowed disabled:opacity-40 ${
                canExport && gameCompleted
                  ? 'border-emerald-400/70 bg-emerald-500/20 text-emerald-200 hover:bg-emerald-500/30 shadow-[0_0_16px_-4px_rgba(16,185,129,0.45)]'
                  : 'border-slate-700 bg-slate-900 text-slate-200 hover:border-slate-500 hover:bg-slate-800'
              }`}
            >
              Export Draft
            </button>
            <button
              type="button"
              disabled={!canUndo}
              onClick={handleUndo}
              className="rounded-lg border border-slate-700 bg-slate-900 px-3 py-1.5 text-xs font-semibold text-slate-200 transition hover:border-slate-500 hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-40"
            >
              Undo
            </button>
            <button
              type="button"
              onClick={handleResetGame}
              className="rounded-lg border border-slate-700 bg-slate-900 px-3 py-1.5 text-xs font-semibold text-slate-200 transition hover:border-slate-500 hover:bg-slate-800"
            >
              Reset Game
            </button>
            {maxGames > 1 && (
              <button
                type="button"
                onClick={handleResetSeries}
                className="rounded-lg border border-rose-500/40 bg-rose-500/10 px-3 py-1.5 text-xs font-semibold text-rose-300 transition hover:border-rose-400/70 hover:bg-rose-500/20"
              >
                Reset Series
              </button>
            )}
          </div>
        </div>
      </header>

      <main className="mx-auto flex w-full max-w-[1440px] flex-1 flex-col gap-4 px-4 py-5 sm:px-6">
        <DraftBoard
          draftState={draftState}
          currentTurn={currentTurn}
          championsById={championsById}
          selectedChampion={selectedChampion}
          currentGame={currentGame}
          maxGames={maxGames}
          fearlessEnabled={fearlessEnabled}
          isBotMode={isBotMode}
          isBotTurn={isBotTurn}
          onNextGame={handleNextGame}
          onResetSeries={handleResetSeries}
        >
          <ChampionGrid
            champions={champions}
            unavailableIds={unavailableIds}
            fearlessLockedIds={fearlessLockedIds}
            selectedChampion={selectedChampion}
            currentTurn={currentTurn}
            isBotTurn={isBotTurn}
            onSelectChampion={handleSelectChampion}
            onLockIn={handleLockIn}
          />
        </DraftBoard>

        <CompPanel draftState={draftState} championsById={championsById} />

        <SeriesHistory
          completedGames={completedGames}
          championsById={championsById}
          fearlessEnabled={fearlessEnabled}
        />
      </main>

      <ExportModal
        isOpen={isExportOpen}
        onClose={() => setIsExportOpen(false)}
        seriesFormat={seriesFormat}
        fearlessEnabled={fearlessEnabled}
        isBotMode={isBotMode}
        completedGames={completedGames}
        draftState={draftState}
        currentGame={currentGame}
        championsById={championsById}
      />
    </div>
  )
}
