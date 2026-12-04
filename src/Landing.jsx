import champions from './data/champions.json'
import { DDRAGON_VERSION } from './data/ddragonVersion.js'

const BASE_URL = import.meta.env.BASE_URL
const REPO_URL = 'https://github.com/KpengDS/lol-draft-sim'
const LIVE_APP_URL = `${BASE_URL}app/`

const FEATURES = [
  {
    title: `${champions.length}-Champion Live Roster`,
    badge: `Data Dragon ${DDRAGON_VERSION}`,
    description:
      'Includes every League of Legends champion with role tags, damage types (AD, AP, Mixed), trait tags, and square icons with automatic initials fallback.',
  },
  {
    title: 'Pro 20-Step Draft Sequence',
    badge: 'Tournament Standard',
    description:
      'Follows the official Ban Phase 1, Pick Phase 1, Ban Phase 2, and Pick Phase 2 order with duplicate prevention, step-by-step Undo, and instant Reset.',
  },
  {
    title: 'BO1 / BO3 / BO5 & Fearless Draft',
    badge: 'Series Ready',
    description:
      'Run single games or multi-game series. When Fearless Draft is ON, every champion picked in earlier games is clearly marked and locked for the rest of the series.',
  },
  {
    title: 'Rule-Based Red Side Bot AI',
    badge: 'Solo Practice',
    description:
      'Practice solo against a Red Side Bot that targets unpicked roles in Ban Phase 2, fills missing positions, and balances AD/AP damage—with smart Blue-turn Undo.',
  },
  {
    title: 'Live Team Comp Analyzer',
    badge: 'Real-Time Feedback',
    description:
      'Tracks Blue vs Red AD/Mixed/AP damage split, 5-role coverage, Frontline/Engage/Poke/Scaling/Utility traits, and actionable composition warnings.',
  },
  {
    title: 'One-Click Markdown & JSON Export',
    badge: 'Shareable Logs',
    description:
      'Export any single game or entire BO3/BO5 series as clean Markdown tables for Discord, Notion, or GitHub, or download structured JSON for analysis.',
  },
]

const WALKTHROUGH_STEPS = [
  {
    step: '01',
    title: 'Configure Your Series & Mode',
    text: 'Choose BO1, BO3, or BO5 in the top bar, toggle Fearless Draft ON/OFF, and select either PvP (Manual) or vs Bot (Red).',
  },
  {
    step: '02',
    title: 'Filter, Preview & Lock In',
    text: 'Search by champion name or filter by Top, Jungle, Mid, Bot, or Support. Click a champion to preview it in the active slot, then click Lock In (or double-click).',
  },
  {
    step: '03',
    title: 'Monitor Comp Balance Live',
    text: 'Watch the Live Team Comp Analyzer below the board update as picks lock in, flagging missing tanks, limited engage, or heavy AD/AP damage skew.',
  },
  {
    step: '04',
    title: 'Advance Series & Export',
    text: 'At Step 20, click Next Game to carry Fearless locks forward, or click Export Draft to copy a full Markdown breakdown or download JSON.',
  },
]

export default function Landing() {
  return (
    <div className="min-h-screen bg-[#090d16] text-slate-100 flex flex-col">
      {/* Top Navigation */}
      <header className="sticky top-0 z-30 border-b border-slate-800/80 bg-[#0d1322]/90 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-6 py-3.5">
          <a href={BASE_URL} className="flex items-center gap-2.5">
            <span className="h-2.5 w-2.5 rounded-full bg-amber-400" />
            <span className="text-base font-extrabold tracking-tight text-amber-400">
              LoL Draft Sim
            </span>
          </a>

          <nav className="hidden items-center gap-6 text-xs font-semibold text-slate-300 md:flex">
            <a href="#problem" className="transition hover:text-white">
              Overview
            </a>
            <a href="#features" className="transition hover:text-white">
              Features
            </a>
            <a href="#usage" className="transition hover:text-white">
              How to Use
            </a>
            <a href="#screenshots" className="transition hover:text-white">
              Screenshots
            </a>
          </nav>

          <div className="flex items-center gap-3 text-xs font-semibold">
            <a
              href={REPO_URL}
              target="_blank"
              rel="noreferrer"
              className="rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-slate-200 transition hover:border-slate-500 hover:text-white"
            >
              GitHub
            </a>
            <a
              href={LIVE_APP_URL}
              className="rounded-lg bg-amber-400 px-4 py-2 font-extrabold text-slate-950 transition hover:bg-amber-300"
            >
              Launch Simulator
            </a>
          </div>
        </div>
      </header>

      <main className="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-20 px-6 py-14 sm:py-20">
        {/* Hero */}
        <section className="flex flex-col items-center text-center">
          <span className="mb-4 inline-flex items-center gap-2 rounded-full border border-amber-500/30 bg-amber-500/10 px-3.5 py-1 text-xs font-semibold uppercase tracking-widest text-amber-300">
            Client-Side &bull; Patch {DDRAGON_VERSION} &bull; {champions.length} Champions
          </span>
          <h1 className="max-w-4xl text-4xl font-extrabold tracking-tight text-white sm:text-5xl lg:text-6xl">
            League of Legends Pro Ban/Pick &amp; Fearless Draft Simulator
          </h1>
          <p className="mt-5 max-w-2xl text-base leading-relaxed text-slate-400 sm:text-lg">
            Practice standard 20-step tournament drafts, run BO3/BO5 Fearless Draft
            series against a rule-based Bot or manually, analyze team comps in real
            time, and export clean Markdown summaries—all in your browser.
          </p>

          <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
            <a
              href={LIVE_APP_URL}
              className="rounded-lg bg-amber-400 px-6 py-3 text-sm font-extrabold text-slate-950 shadow-[0_0_24px_-4px_rgba(251,191,36,0.45)] transition hover:bg-amber-300"
            >
              Launch Draft Simulator &rarr;
            </a>
            <a
              href={REPO_URL}
              target="_blank"
              rel="noreferrer"
              className="rounded-lg border border-slate-700 bg-slate-900 px-6 py-3 text-sm font-semibold text-slate-200 transition hover:border-slate-500 hover:text-white"
            >
              View Source on GitHub
            </a>
          </div>
        </section>

        {/* What It Is & Problem Solved */}
        <section id="problem" className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <div className="rounded-2xl border border-slate-800/90 bg-[#0d1322] p-7 shadow-lg">
            <span className="text-xs font-bold uppercase tracking-widest text-sky-400">
              What It Is
            </span>
            <h2 className="mt-2 text-2xl font-extrabold text-white">
              A Fast, Zero-Setup Esports Draft Sandbox
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-slate-300">
              LoL Draft Sim is a static, client-side web application built for players,
              Clash squads, amateur teams, and coaches who want to rehearse tournament
              drafting without accounts, servers, or lobby setup.
            </p>
          </div>

          <div className="rounded-2xl border border-slate-800/90 bg-[#0d1322] p-7 shadow-lg">
            <span className="text-xs font-bold uppercase tracking-widest text-rose-400">
              Problem Solved
            </span>
            <h2 className="mt-2 text-2xl font-extrabold text-white">
              Practice Fearless Series &amp; Comp Checks Solo
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-slate-300">
              Testing drafts in the League client requires 10 players in a custom
              lobby, offers no Fearless Draft lock tracking across BO3/BO5 games, and
              gives zero feedback on damage splits or engage gaps. LoL Draft Sim solves
              all three with an interactive 20-step board, automated Fearless locks,
              a Red Side Bot opponent, live comp diagnostics, and instant Markdown
              exports.
            </p>
          </div>
        </section>

        {/* Key Features */}
        <section id="features" className="flex flex-col gap-6">
          <div className="flex flex-col gap-2">
            <span className="text-xs font-bold uppercase tracking-widest text-amber-400">
              Capabilities
            </span>
            <h2 className="text-2xl font-extrabold text-white sm:text-3xl">
              Everything Built Into the Simulator
            </h2>
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
            {FEATURES.map((feature) => (
              <div
                key={feature.title}
                className="flex flex-col justify-between rounded-xl border border-slate-800/90 bg-[#0d1322] p-5 shadow-lg"
              >
                <div>
                  <span className="inline-block rounded border border-slate-700 bg-slate-900 px-2 py-0.5 text-[11px] font-bold uppercase tracking-wider text-sky-300">
                    {feature.badge}
                  </span>
                  <h3 className="mt-3 text-base font-bold text-white">
                    {feature.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-400">
                    {feature.description}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* How to Use + Examples */}
        <section id="usage" className="flex flex-col gap-8">
          <div className="flex flex-col gap-2">
            <span className="text-xs font-bold uppercase tracking-widest text-sky-400">
              Usage Guide
            </span>
            <h2 className="text-2xl font-extrabold text-white sm:text-3xl">
              How to Run a Draft
            </h2>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {WALKTHROUGH_STEPS.map((item) => (
              <div
                key={item.step}
                className="rounded-xl border border-slate-800/90 bg-[#0d1322] p-5"
              >
                <span className="font-mono text-xs font-extrabold text-amber-400">
                  STEP {item.step}
                </span>
                <h3 className="mt-2 text-sm font-bold text-white">{item.title}</h3>
                <p className="mt-2 text-xs leading-relaxed text-slate-400">
                  {item.text}
                </p>
              </div>
            ))}
          </div>

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            <div className="rounded-xl border border-sky-500/25 bg-[#0d1322] p-6">
              <span className="rounded border border-sky-500/30 bg-sky-500/10 px-2 py-0.5 text-[11px] font-bold uppercase text-sky-300">
                Example 1
              </span>
              <h3 className="mt-3 text-lg font-bold text-white">
                Quick Solo Practice vs Bot
              </h3>
              <ol className="mt-3 list-decimal space-y-2 pl-5 text-sm text-slate-300">
                <li>
                  Open the simulator and switch the mode toggle to{' '}
                  <strong className="text-white">vs Bot (Red)</strong>.
                </li>
                <li>
                  Ban high-priority flex picks for Blue Side; Red Bot responds after
                  ~600ms with targeted bans and role-balanced picks.
                </li>
                <li>
                  Need to test a different counterpick? Click{' '}
                  <strong className="text-white">Undo</strong> to rewind directly back
                  to Blue Side&apos;s last turn without the Bot racing you.
                </li>
              </ol>
            </div>

            <div className="rounded-xl border border-purple-500/25 bg-[#0d1322] p-6">
              <span className="rounded border border-purple-500/30 bg-purple-500/10 px-2 py-0.5 text-[11px] font-bold uppercase text-purple-300">
                Example 2
              </span>
              <h3 className="mt-3 text-lg font-bold text-white">
                BO3 Fearless Series &amp; Markdown Export
              </h3>
              <ol className="mt-3 list-decimal space-y-2 pl-5 text-sm text-slate-300">
                <li>
                  Select <strong className="text-white">BO3</strong> (which enables{' '}
                  <strong className="text-white">Fearless: ON</strong> by default) and
                  complete all 20 steps of Game 1.
                </li>
                <li>
                  Click <strong className="text-white">Next Game (Game 2)</strong>. All
                  10 champions picked in Game 1 are tagged{' '}
                  <strong className="text-purple-300">Fearless</strong> and locked in
                  the pool, with a Series History bar tracking prior picks.
                </li>
                <li>
                  Click <strong className="text-white">Export Draft</strong> &rarr;{' '}
                  <strong className="text-amber-300">Copy Markdown</strong> to share the
                  entire series and comp analysis in Discord or team notes.
                </li>
              </ol>
            </div>
          </div>
        </section>

        {/* Screenshots */}
        <section id="screenshots" className="flex flex-col gap-6">
          <div className="flex flex-col gap-2">
            <span className="text-xs font-bold uppercase tracking-widest text-emerald-400">
              Preview
            </span>
            <h2 className="text-2xl font-extrabold text-white sm:text-3xl">
              Screenshots
            </h2>
          </div>

          <div className="grid grid-cols-1 gap-8 lg:grid-cols-2">
            <figure className="overflow-hidden rounded-2xl border border-slate-800 bg-[#0d1322] shadow-xl">
              <img
                src={`${BASE_URL}screenshots/draft-board.png`}
                alt="LoL Draft Simulator board showing completed Game 1 bans, picks, champion filter grid, and Live Team Comp Analyzer"
                className="w-full border-b border-slate-800 object-cover"
                loading="lazy"
              />
              <figcaption className="p-4 text-xs leading-relaxed text-slate-300">
                <strong className="text-white">Draft Board &amp; Comp Analyzer:</strong>{' '}
                Completed Game 1 in a BO3 Fearless series with Blue/Red ban and pick
                columns, Top-role filtered champion grid, and live AD/Mixed/AP &amp;
                trait diagnostics below.
              </figcaption>
            </figure>

            <figure className="overflow-hidden rounded-2xl border border-slate-800 bg-[#0d1322] shadow-xl">
              <img
                src={`${BASE_URL}screenshots/export-modal.png`}
                alt="Export Draft Summary modal displaying formatted Markdown table, comp summary, Copy Markdown, and Download JSON buttons"
                className="w-full border-b border-slate-800 object-cover"
                loading="lazy"
              />
              <figcaption className="p-4 text-xs leading-relaxed text-slate-300">
                <strong className="text-white">Export Draft Modal:</strong> One-click
                Markdown summary with bans, role/damage pick table, and team comp
                insights, plus Download JSON support.
              </figcaption>
            </figure>
          </div>
        </section>
      </main>

      <footer className="border-t border-slate-800/80 bg-[#0b101d]">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-3 px-6 py-6 text-xs text-slate-400 sm:flex-row">
          <span>
            LoL Draft Sim &bull; Built with React, Vite &amp; Tailwind CSS v4
          </span>
          <div className="flex items-center gap-4">
            <a href={LIVE_APP_URL} className="font-semibold text-amber-300 hover:underline">
              Open Simulator
            </a>
            <a
              href={REPO_URL}
              target="_blank"
              rel="noreferrer"
              className="hover:text-white"
            >
              GitHub Repository
            </a>
          </div>
        </div>
      </footer>
    </div>
  )
}
