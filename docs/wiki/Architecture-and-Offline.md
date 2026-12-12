# Architecture & Offline Design

## Core Boundaries
- **`src/App.tsx`**: Hash/query routing (`#module/target` / `?mod=...`), hardware back navigation (`nova:back`), App Lock gate, lazy module registry, and error boundaries.
- **`src/components/Shell.tsx`**: Persistent shell chrome, 4-mode top bar (`All`, `Study`, `Tools`, `Entertainment`), command palette (`Ctrl+K`), storage/IDB status warning banner, and floating `MiniPlayer`.
- **`src/lib/storage.ts` & `src/lib/idbDatasets.ts`**: Central persistence layer. Every persistent key begins with `nova_` and must be registered in `ALL_LS_KEYS`. Large datasets automatically offload to IndexedDB when `localStorage` approaches WebView limits while surfacing verification flags cleanly.
- **`src/lib/netClient.ts`**: Single outbound HTTP client for optional online features (`World Desk`, `Live Earth`, `Network Tools`, `ArroxyDownloader`). Enforces private-LAN boundaries, stream byte limits, and offline guards.

## Offline Shell Architecture
- **Single-File Production Bundle:** `vite-plugin-singlefile` bundles JS, CSS, and assets into `dist/index.html`.
- **Service Worker (`public/sw.js`):** Serves cached app-shell resources cleanly when hosted over `http://` or `https://` without breaking local `file://` WebView environments.
