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

---
## Issue 2 (@FIXME): Reverse Proxy Not Working

### What Seems Wrong
After setting up nginx reverse proxy with `./setup.sh setup` and `./setup.sh start`, accessing https://localhost and https://localhost/graphql resulted in `ERR_CONNECTION_REFUSED`

### Potential Root Cause
Docker container running nginx couldn't reach the dev servers on the host machine:
- Docker's `network_mode: host` should allow container to reach host services, but it wasn't working on macOS Docker Desktop
- The nginx container couldn't establish connections to the dev servers

### What I Tried
In the file `docker/proxy/nginx/conf.d/default.conf` tried  one of the following:
```conf
upstream frontend {
  server        127.0.0.1:5173; // original config
  server        host.docker.internal:5173; // (macOS Docker special DNS)
  server        localhost:4000;
  server        10.0.0.214:4000; // local network IP
}

upstream graphql {
  server        127.0.0.1:4000;
  server        host.docker.internal:4000;
  server        localhost:4000;
  server        10.0.0.214:4000;
}
```

### Result
None of these worked, will stick to bypass the reverse proxy for development and use direct urls http://localhost:5173 and http://localhost:4000/graphql
