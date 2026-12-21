# NOVA ✦

[![Verify NOVA](https://github.com/1149CipherX/NOVA/actions/workflows/verify.yml/badge.svg)](https://github.com/1149CipherX/NOVA/actions/workflows/verify.yml)
[![Release NOVA](https://github.com/1149CipherX/NOVA/actions/workflows/release.yml/badge.svg)](https://github.com/1149CipherX/NOVA/actions/workflows/release.yml)
[![Deploy YT Audio Relay](https://github.com/1149CipherX/NOVA/actions/workflows/pages.yml/badge.svg)](https://github.com/1149CipherX/NOVA/actions/workflows/pages.yml)
![React 19](https://img.shields.io/badge/React-19-22d3ee?logo=react&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-5.9-3178c6?logo=typescript&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-7-8b5cf6?logo=vite&logoColor=white)

**NOVA (`v11.50`)** is a private, offline-first HSSC-II (FBISE ICS) study companion and personal productivity super-app built with React 19, TypeScript, Tailwind CSS, and Vite (bundling into a single self-contained `dist/index.html` for Android WebView, AppMint ZIP-to-APK, or Capacitor deployment).

> **Quick Links:** [Latest AppMint Release](https://github.com/1149CipherX/NOVA/releases/latest) · [GitHub Wiki](https://github.com/1149CipherX/NOVA/wiki) · [Architecture Docs](./docs/APP-ARCHITECTURE.md) · [Security Policy](./SECURITY.md) · [Mini Projects](https://github.com/1149CipherX/mini-projects)

## Features Highlights

- **All 7 HSSC-II ICS Subjects Chapter-Wise:** Computer Science, Physics, Mathematics, Pakistan Studies, English, Urdu, and Tarjuma-tul-Quran organized canonically across **81** chapters/sections with MCQs, Short Questions, Long Questions, Worked Solved Answers, and interactive Concept Graphs.
- **Federal Board (FBISE) SLO Focus:** Dedicated **`SLO Concept Challenges`** exposing common rote traps vs core concepts, per-subject SLO mastery trackers, and 2026–27 subject blueprints.
- **Power Backup & Offline Vaults:** Passphrase-protected **AES-256-GCM** or integrity-checked Checksum JSON backups covering profile name/bio/photo, XP/level, themes & Studio customizations, interests, usage history, most-used & liked items, subject PDFs/docs (`<= 12 MB/file`, `<= 40 MB total`), custom study material, Life OS audio clips, YT custom playlists, and bounded offline Media Player clips (`<= 3 MB/track`, `<= 10 MB total`) + video thumbnails.
- **Offline Study & Utility Toolkit:** FSRS-inspired Spaced Repetition (`Review`), Timed Exam Hall (`Exam`), Offline Python IDE, Math & Physics Labs, Offline In-App PDF Vault (`pdfjs-dist`), Media Player (`Songs` vs `Movies & Other`), Chess, Ludo, 13 Arcade games, `sw.js` app-shell cache, and Android WebView bridges.

## Repository Structure

```text
.
├── .github/
│   ├── ISSUE_TEMPLATE/   # Bug report, feature request & link config
│   ├── workflows/        # Verify CI, rolling/tag AppMint Releases, YT Relay Pages
│   ├── dependabot.yml    # Automated weekly npm & Actions dependency updates
│   └── release.yml       # Auto-categorized release changelog configuration
├── docs/                 # Architecture, native notification & APK audit docs
│   ├── APP-ARCHITECTURE.md
│   ├── NATIVE-NOTIFICATIONS.md
│   ├── NOVA-analysis.md
│   └── wiki/             # Synced markdown sources for GitHub Wiki pages
├── public/               # Static service worker (sw.js)
├── relay/                # GitHub Pages host source for YT Audio Relay
├── scripts/              # Audit, chapter coverage, FBISE accuracy & smoke suites
├── src/                  # React 19 + TypeScript application source
├── AGENTS.md             # Project changelog & technical verification guide
├── CONTRIBUTING.md       # Contributor rules & local test checks
├── SECURITY.md           # Offline privacy, App Lock & AES-256-GCM model
├── package.json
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

# Package AppMint ZIP (contents of dist/ placed at ZIP root)
npm run appmint:zip

# Run complete audit, typecheck, smoke & verification suite
npm run verify
```

## Releases & Packaging

- Every push to `main` runs **Verify NOVA** (`audit`, `typecheck`, `appmint:build`, `test:overlay`, `test:study`, `test:chess`, `test:chapters`, `test:fbise-accuracy`, `test:content-audit`, `test:storage`, `test:security`) and **Release NOVA**, which packages `Nova_latest_AppMint_Upload.zip` and publishes it to the rolling `latest` tag.
- Tagged releases (`v*`, e.g., `v11.50.0`) automatically publish versioned AppMint ZIP releases with categorized release notes.
- See [docs/APP-ARCHITECTURE.md](./docs/APP-ARCHITECTURE.md), [docs/WIDGETS.md](./docs/WIDGETS.md), [docs/NATIVE-NOTIFICATIONS.md](./docs/NATIVE-NOTIFICATIONS.md), and [Contributing](./CONTRIBUTING.md) for full details.
