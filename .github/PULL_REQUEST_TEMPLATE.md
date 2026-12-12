## Summary
- What changed and why?

## Verification
- [ ] `npm run appmint:build` passes (`audit-project.mjs`, `tsc --noEmit`, `check-node-imports.mjs`, `vite build`, `verify-appmint-output.mjs`)
- [ ] `npm run test:study` and `npm run test:chess` pass
- [ ] Any new `nova_*` keys are registered in `ALL_LS_KEYS` (`src/lib/storage.ts`)
- [ ] Verified mobile / narrow-viewport WebView layout (no clipped controls or overflow)
