# Contributing to NOVA ✦

## Local Setup

```bash
npm ci
npm run dev
```

## Persistence & Coding Rules
1. **Persistent Keys:** Every `localStorage` key must start with `nova_` and be added to `ALL_LS_KEYS` in `src/lib/storage.ts`. Use `lsGet`/`lsSet`/`lsRemove` or `useLocalState`.
2. **Offline Safety:** Keep core study, games, and utilities 100% functional without network access. Route any online fetch through `src/lib/netClient.ts`.
3. **Mobile-First WebView UI:** Target Android portrait screens cleanly, keep controls accessible on touch devices, and avoid browser blocking dialogs (`alert`/`confirm`/`prompt`).
4. **Academic Provenance:** Clearly preserve textbook vs inferred classifications in FBISE HSSC-II content packs.

## Required Checks Before Opening a PR

```bash
npm run appmint:build
npm run test:study
npm run test:chess
npm run test:storage
```

Run `npm run verify` for the complete audit and Playwright verification suite.
