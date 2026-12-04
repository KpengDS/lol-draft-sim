import champions from './data/champions.json'

const BASE_URL = import.meta.env.BASE_URL

export default function App() {
  return (
    <div className="min-h-screen bg-[#090d16] text-slate-100 flex flex-col">
      <header className="border-b border-slate-800 bg-[#0d1322] px-6 py-3">
        <div className="mx-auto flex max-w-7xl items-center justify-between">
          <div className="flex items-center gap-3">
            <a
              href={BASE_URL}
              className="text-sm font-medium text-slate-400 transition hover:text-white"
            >
              &larr; Docs
            </a>
            <span className="text-slate-700">|</span>
            <h1 className="text-base font-bold tracking-tight text-amber-400">
              LoL Draft Simulator
            </h1>
          </div>
          <span className="rounded border border-slate-700 bg-slate-900 px-2.5 py-1 text-xs font-medium text-slate-300">
            {champions.length} Champions Loaded
          </span>
        </div>
      </header>

      <main className="mx-auto flex w-full max-w-7xl flex-1 flex-col items-center justify-center px-6 py-16 text-center">
        <div className="max-w-lg rounded-xl border border-slate-800 bg-[#0d1322] p-8 shadow-xl">
          <p className="text-xs font-semibold uppercase tracking-widest text-sky-400">
            Simulator Workspace
          </p>
          <h2 className="mt-2 text-2xl font-bold text-white">
            Draft Engine Coming in Stage 2
          </h2>
          <p className="mt-3 text-sm text-slate-400">
            Multi-page build, Tailwind CSS v4, and the {champions.length}-champion
            static pool are wired up and ready.
          </p>
        </div>
      </main>
    </div>
  )
}
