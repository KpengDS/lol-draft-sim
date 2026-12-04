# LoL Draft Sim

A client-side League of Legends Ban/Pick & Fearless Draft Simulator with real-time team composition analysis and one-click Markdown/JSON export.

- **Project Docs & Overview:** https://kpengds.github.io/lol-draft-sim/
- **Live Draft Simulator:** https://kpengds.github.io/lol-draft-sim/app/
- **Repository:** https://github.com/KpengDS/lol-draft-sim

## Why This Tool Exists

Practicing drafts in the League client requires a 10-player custom lobby, lacks built-in Fearless Draft tracking across BO3/BO5 series, and gives no instant feedback on damage splits or frontline coverage. **LoL Draft Sim** provides a zero-setup browser sandbox for solo or team draft prep.

## Features

- **Full 173-Champion Roster (Data Dragon `16.23.1`):** Searchable pool with role filter tabs (`All`, `Top`, `Jungle`, `Mid`, `Bot`, `Support`) and automatic initials fallback if an icon fails to load.
- **Standard Pro 20-Step Sequence:** Official `Ban Phase 1 → Pick Phase 1 → Ban Phase 2 → Pick Phase 2` order with duplicate prevention, `Undo`, and `Reset Game`.
- **BO1 / BO3 / BO5 & Fearless Draft:** Tracks series history across games and locks previously picked champions when Fearless Draft is enabled.
- **Rule-Based vs Bot (Red Side):** Automated opponent that targets unpicked roles in Ban Phase 2, covers missing roles, balances AD/AP damage, and supports Blue-turn `Undo`.
- **Live Team Comp Analyzer:** Real-time Blue vs Red AD/Mixed/AP stacked bar, 5-role coverage indicators, trait counts (`Frontline / Tank`, `Engage / CC`, `Poke / Range`, `Hypercarry / Scaling`, `Utility / Peel`), and actionable warnings.
- **Markdown & JSON Export:** One-click **Copy Markdown** summary for an entire series or single game, plus **Download JSON**.

## Screenshots

### Draft Board & Live Team Comp Analyzer
![Draft Board and Live Team Comp Analyzer](public/screenshots/draft-board.png)

### Export Draft Summary Modal
![Export Draft Summary Modal](public/screenshots/export-modal.png)

## Local Development

```bash
npm install
npm run dev          # Start local dev server (Landing at /, Simulator at /app/)
npm run lint         # Run Oxlint checks
npm run build        # Build multi-page production bundle to ./dist
npm run sync:champions  # Sync full roster & latest patch version from Riot Data Dragon
```

## Tech Stack

- **UI & Build:** React 19, Vite 8 (multi-page MPA), Tailwind CSS v4
- **Data:** Static champion roster synced from Riot Data Dragon CDN
- **Quality & Hosting:** Oxlint, GitHub Actions → GitHub Pages
