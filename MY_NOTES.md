# My Notes - Event Registration System Challenge

## Issue 1: rush build Failed

### What Was Wrong
`rush build` failed with error: `Error [ERR_REQUIRE_ESM]: require() of ES Module not supported`

### Root Cause
- Vite 7.0.0 is ESM-only, but was being loaded as CommonJS by Rush
- `@vitejs/plugin-react` is CommonJS and couldn't handle ESM Vite
- `vite.config.ts` was using CommonJS `__dirname` which doesn't exist in ESM modules

### How It Was Fixed
1. Added `"type": "module"` to `apps/frontend/package.json` to enable ESM in the frontend package
2. Ran `rush update` to refresh dependencies

### Result
`rush build` and `rush rebuild` now work successfully

### Additional info
- `node:url` usage in `apps/frontend/vite.config.ts` instead of `url` makes it explicit that it is node's builtin module, avoids confusion for example with an npm package called `url`