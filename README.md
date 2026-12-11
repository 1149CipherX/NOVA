# NOVA ✦

**NOVA (`v11.50`)** is a private, offline-first HSSC-II (FBISE ICS) study companion and personal productivity super-app built with React 19, TypeScript, Tailwind CSS, and Vite (bundling into a single self-contained `dist/index.html` for Android WebView / AppMint / Capacitor deployment).

## Features Highlights

- **All 7 HSSC-II ICS Subjects Chapter-Wise:** Computer Science, Physics, Mathematics, Pakistan Studies, English, Urdu, and Tarjuma-tul-Quran organized canonically across **81** chapters/sections with MCQs, Short Questions, Long Questions, Worked Solved Answers, and **85** interactive Concept Graphs.
- **Federal Board (FBISE) SLO Focus:** Dedicated **`SLO Concept Challenges`** exposing common rote traps vs core concepts, per-subject SLO mastery trackers, and 2026–27 subject blueprints.
- **Daily Spotlight & NOVA Engine:** Interactive Quotes, Facts, 3 Exam Terms, FBISE SLO Concept, Formula, Word, and Riddle of the day, plus 14 multi-module `"Can you beat NOVA?"` challenges and weekly Streak Shields.
- **Offline Study & Utility Toolkit (59 Modules):** FSRS-inspired Spaced Repetition (`Review`), Timed Exam Hall (`Exam`), Offline Python IDE, Math & Physics Labs, Offline In-App PDF Vault (`pdfjs-dist`), Media Player (`Songs` vs `Movies & Other`), Chess, Ludo, 13 Arcade games, AES-256-GCM Backups, and Android WebView bridges.

## Repository Structure

```text
.
├── .github/workflows/    # Automated CI checks (audit, typecheck, build, chapter coverage)
├── docs/                 # Architecture, native notification & APK audit docs
│   ├── APP-ARCHITECTURE.md
│   ├── NATIVE-NOTIFICATIONS.md
│   └── NOVA-analysis.md
├── public/               # Static service worker (sw.js)
├── scripts/              # Automated project, chapter, FBISE accuracy & Playwright verification scripts
├── src/
│   ├── components/       # Shared UI components, Shell, PdfReaderModal, Visuals
│   ├── data/
│   │   ├── banks/        # Question banks (studyBankA..O)
│   │   ├── expansions/   # Cross-section expansion & pack waves
│   │   ├── subjects/     # Core curriculum, formulas, glossary, SLOs, solved answers & graphs
│   │   └── knowledge/    # Books, careers, faith, GK, riddles, timelines, world map & skills
│   ├── lib/              # Storage/IDB layer, chapterOrganizer, NOVA engine, Python runtime, bridges
│   ├── modules/          # Lazy-loaded feature modules (study, settings, tools, games, life OS)
│   └── utils/            # Shared utilities
├── AGENTS.md             # Project changelog & technical verification guide
├── index.html            # Entry HTML
├── package.json
├── package-lock.json
├── tsconfig.json
└── vite.config.ts
```

## Getting Started

```bash
# Install dependencies
npm ci

# Start local dev server
npm run dev

# Build self-contained single-file production bundle (dist/index.html)
npm run appmint:build

# Run full audit, typecheck, smoke & Playwright verification suite
npm run verify
```

## Android / AppMint Packaging

1. Run `npm run appmint:build` to generate `dist/index.html` and `dist/sw.js`.
2. Archive the **contents inside `dist/`** (with `index.html` at the ZIP root — not the `dist/` folder itself) for AppMint ZIP-to-APK, or wrap with Capacitor.
3. See [docs/APP-ARCHITECTURE.md](./docs/APP-ARCHITECTURE.md) and [docs/NATIVE-NOTIFICATIONS.md](./docs/NATIVE-NOTIFICATIONS.md) for bridge and notification details.
