const BASE_URL = import.meta.env.BASE_URL

export default function Landing() {
  return (
    <div className="min-h-screen bg-[#090d16] text-slate-100 flex flex-col">
      <header className="border-b border-slate-800/80 bg-[#0d1322]/80 backdrop-blur">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-6 py-4">
          <span className="text-lg font-bold tracking-tight text-amber-400">
            LoL Draft Sim
          </span>
          <nav className="flex items-center gap-4 text-sm">
            <a
              href="https://github.com/KpengDS/lol-draft-sim"
              target="_blank"
              rel="noreferrer"
              className="text-slate-300 transition hover:text-white"
            >
              GitHub
            </a>
            <a
              href={`${BASE_URL}app/`}
              className="rounded-md bg-sky-500 px-4 py-2 font-semibold text-slate-950 transition hover:bg-sky-400"
            >
              Launch Simulator
            </a>
          </nav>
        </div>
      </header>

      <main className="mx-auto flex w-full max-w-5xl flex-1 flex-col items-center justify-center px-6 py-20 text-center">
        <span className="mb-4 rounded-full border border-amber-500/30 bg-amber-500/10 px-3 py-1 text-xs font-semibold uppercase tracking-widest text-amber-300">
          Stage 1 Scaffolding
        </span>
        <h1 className="max-w-3xl text-4xl font-extrabold tracking-tight text-white sm:text-5xl">
          League of Legends Pro Ban/Pick &amp; Fearless Draft Simulator
        </h1>
        <p className="mt-4 max-w-2xl text-base text-slate-400 sm:text-lg">
          Practice standard 20-step tournament drafts, BO1/BO3/BO5 Fearless series,
          real-time team composition analysis, and one-click Markdown exports.
        </p>
        <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
          <a
            href={`${BASE_URL}app/`}
            className="rounded-lg bg-amber-400 px-6 py-3 text-sm font-bold text-slate-950 transition hover:bg-amber-300"
          >
            Open Draft Simulator
          </a>
          <a
            href="https://github.com/KpengDS/lol-draft-sim"
            target="_blank"
            rel="noreferrer"
            className="rounded-lg border border-slate-700 bg-slate-900 px-6 py-3 text-sm font-semibold text-slate-200 transition hover:border-slate-500 hover:text-white"
          >
            View Repository
          </a>
        </div>
      </main>
    </div>
  )
}
