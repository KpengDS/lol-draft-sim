import { useEffect, useMemo, useRef, useState } from 'react'
import {
  buildSeriesGamesList,
  generateDraftJson,
  generateDraftMarkdown,
} from '../logic/exportDraft.js'

function copyTextFallback(text) {
  const textarea = document.createElement('textarea')
  textarea.value = text
  textarea.setAttribute('readonly', '')
  textarea.style.position = 'fixed'
  textarea.style.opacity = '0'
  document.body.appendChild(textarea)
  textarea.select()
  document.execCommand('copy')
  document.body.removeChild(textarea)
}

export default function ExportModal({
  isOpen,
  onClose,
  seriesFormat,
  fearlessEnabled,
  isBotMode,
  completedGames,
  draftState,
  currentGame,
  championsById,
}) {
  const [copied, setCopied] = useState(false)
  const copyTimerRef = useRef(null)

  const games = useMemo(
    () =>
      isOpen
        ? buildSeriesGamesList({ completedGames, draftState, currentGame })
        : [],
    [isOpen, completedGames, draftState, currentGame],
  )

  const markdown = useMemo(
    () =>
      isOpen
        ? generateDraftMarkdown({
            seriesFormat,
            fearlessEnabled,
            isBotMode,
            games,
            championsById,
          })
        : '',
    [isOpen, seriesFormat, fearlessEnabled, isBotMode, games, championsById],
  )

  useEffect(() => {
    if (!isOpen) return undefined

    function handleKeyDown(e) {
      if (e.key === 'Escape') {
        onClose()
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [isOpen, onClose])

  useEffect(() => {
    return () => {
      if (copyTimerRef.current) {
        window.clearTimeout(copyTimerRef.current)
      }
    }
  }, [])

  if (!isOpen) return null

  async function handleCopyMarkdown() {
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(markdown)
      } else {
        copyTextFallback(markdown)
      }
      setCopied(true)
      if (copyTimerRef.current) {
        window.clearTimeout(copyTimerRef.current)
      }
      copyTimerRef.current = window.setTimeout(() => setCopied(false), 2000)
    } catch {
      copyTextFallback(markdown)
      setCopied(true)
      if (copyTimerRef.current) {
        window.clearTimeout(copyTimerRef.current)
      }
      copyTimerRef.current = window.setTimeout(() => setCopied(false), 2000)
    }
  }

  function handleDownloadJson() {
    const jsonString = generateDraftJson({
      seriesFormat,
      fearlessEnabled,
      isBotMode,
      games,
      championsById,
    })
    const blob = new Blob([jsonString], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = `lol-draft-${seriesFormat.toLowerCase()}.json`
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
    URL.revokeObjectURL(url)
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="export-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose()
      }}
    >
      <div className="flex max-h-[85vh] w-full max-w-3xl flex-col overflow-hidden rounded-xl border border-slate-700/80 bg-[#0d1322] shadow-2xl">
        {/* Modal Header */}
        <div className="flex items-center justify-between border-b border-slate-800 px-5 py-4">
          <div>
            <h2 id="export-modal-title" className="text-base font-extrabold text-white">
              Export Draft Summary
            </h2>
            <p className="mt-0.5 text-xs text-slate-400">
              {seriesFormat} &bull; {games.length} Game{games.length !== 1 ? 's' : ''} included
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close export modal"
            className="rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-1 text-xs font-bold text-slate-300 transition hover:border-slate-500 hover:text-white"
          >
            Close
          </button>
        </div>

        {/* Markdown Preview */}
        <div className="flex-1 overflow-y-auto p-5">
          <pre className="whitespace-pre-wrap break-words rounded-lg border border-slate-800 bg-slate-950/90 p-4 font-mono text-xs leading-relaxed text-slate-200">
            {markdown}
          </pre>
        </div>

        {/* Footer Actions */}
        <div className="flex flex-wrap items-center justify-end gap-2.5 border-t border-slate-800 bg-[#0b101d] px-5 py-3.5">
          <button
            type="button"
            onClick={handleDownloadJson}
            className="rounded-lg border border-slate-700 bg-slate-900 px-4 py-2 text-xs font-bold text-slate-200 transition hover:border-slate-500 hover:bg-slate-800"
          >
            Download JSON
          </button>
          <button
            type="button"
            onClick={handleCopyMarkdown}
            className={`rounded-lg border px-4 py-2 text-xs font-extrabold transition ${
              copied
                ? 'border-emerald-400 bg-emerald-500 text-slate-950'
                : 'border-amber-300 bg-amber-400 text-slate-950 hover:bg-amber-300'
            }`}
          >
            {copied ? 'Copied!' : 'Copy Markdown'}
          </button>
        </div>
      </div>
    </div>
  )
}
