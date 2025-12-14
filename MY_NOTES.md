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
  server        host.docker.internal:5173; // macOS Docker special DNS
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

### Decision: Use Individual Services Instead
After failed reverse proxy attempts, I chose to use individual development servers as the README suggests:

From `README.md`, Section "Environment Setup":
> **Individual Development Servers:**
> - **Frontend**: http://localhost:5173 (or next available port if 5173 is in use)
> - **GraphQL**: http://localhost:4000/graphql

### Result
Since the reverse proxy approach (Option 2) had Docker networking issues on macOS, I switched to Option 1 (Individual Development Servers)

---

## Issue 3: Frontend Can't Communicate with GraphQL

### What Was Wrong
Frontend on http://localhost:5173 showed error messages:
- "Failed to load events: Network response was not ok"
- "Backend connection failed: Network response was not ok"

GraphQL server on http://localhost:4000/graphql was running but frontend couldn't reach it.

### Root Cause
The project was designed to use a reverse proxy (nginx) to serve both frontend and GraphQL under a single domain. Without the reverse proxy:
- Frontend running on `http://localhost:5173`
- GraphQL running on `http://localhost:4000`
- These are different origins, triggering CORS restrictions
- The `env.example` showed `CORS_ORIGIN=http://localhost:5173`, but this wasn't being set in the dev script

### How It Was Fixed
Two-part solution since reverse proxy setup failed (Issue #2):

1. **Updated GraphQL dev script** to explicitly set CORS_ORIGIN:
```json
"dev": "DATABASE_URL=sqlite:../../database.sqlite CORS_ORIGIN=http://localhost:5173 bun run src/index.ts"
```

2. **Updated frontend GraphQL client** in `apps/frontend/src/graphql/execute.ts`:
```typescript
// Use the full GraphQL URL in development, relative path in production
const graphqlUrl = import.meta.env.DEV ? 'http://localhost:4000/graphql' : '/graphql'
// using import.meta.env.DEV and not process.env because process.env is not available in the browser
const response = await fetch(graphqlUrl, { 
  // ...
```


### Result
This workaround allows the frontend to:
- Explicitly point to the backend at `http://localhost:4000/graphql` (absolute URL)
- Requires CORS to be enabled on the GraphQL server
- Works without needing the reverse proxy, can fetch data from GraphQL server. All data loads properly.

---

## Issue 4 (@NOTIFY): Incomplete dotenv Integration

### What Was Wrong
The project has misleading environment variable setup:
- `env.example` file exists (suggests `.env` file should be created from `env.example` and used)
- `dotenv` package IS installed (as transitive dependency of Parcel build tool as per `libs/ui/package-lock.json`)
- BUT `dotenv` is NOT actually used to load `.env` files in the application
- Environment variables are hardcoded in `apps/graphql/package.json` dev script instead

### Root Cause
The project appears to have been designed to use dotenv for environment loading, but the integration was never completed:
- `libs/env-parser/src/index.ts` exports a `parseEnv()` function with centralized error handling
- This function is declared as `export` but is NEVER called or used anywhere in the codebase
- Each parse function (`parseDatabaseConfig`, `parseServerConfig`, etc.) directly calls Zod's `.parse()` instead
- Suggests incomplete refactoring where developer created the helper but didn't integrate it

### What Should Have Been Done
```typescript
// In apps/graphql/src/index.ts (at top):
import dotenv from 'dotenv'
dotenv.config()  // Load .env file into process.env

// Then package.json could be simpler:
"dev": "bun run src/index.ts"  // No env vars needed in script
```

### Current Workaround
Environment variables are set directly in package.json dev scripts:
```json
"dev": "DATABASE_URL=sqlite:../../database.sqlite CORS_ORIGIN=http://localhost:5173 bun run src/index.ts"
```

### Result
The setup works but is inconsistent. The `env.example` and unused `parseEnv()` function suggest incomplete dotenv integration. Not a blocker for challenge work, but indicates incomplete project setup.

#### How parseEnv() Should Have Been Used

The `libs/env-parser/src/index.ts` file exports a `parseEnv()` helper function with centralized error handling, but it's never imported or called anywhere.

**Current Pattern (Direct Zod calls):**
```typescript
// Each parse function directly calls Zod, duplicating error handling
export function parseServerConfig(env?: Record<string, string | undefined>): ServerConfig {
  return serverConfigSchema.parse(env || process.env);  // ← Direct call
}
```

**Intended Pattern (Using parseEnv helper):**
```typescript
// All parse functions should delegate to the helper
export function parseServerConfig(env?: Record<string, string | undefined>): ServerConfig {
  return parseEnv(serverConfigSchema, env || process.env);  // ← Uses helper
}
```

## Issue 5 (@NOTIFY): Inconsistent event data

### What Is Wrong
I found an event with inconsistent data
```json
"event": {
      "id": "1600",
      "title": "Drumming Circle 1207",
      "description": "Join us for an engaging drumming circle session designed to promote wellness and community connection. This activity is suitable for various fitness levels and encourages social interaction.",
      "startTime": "2025-12-05T05:00:00.000Z",
      "endTime": "2025-12-05T07:22:24.960Z",
      "currentParticipants": 16,
      "availableSpots": 4,
      "maxParticipants": 20,
      "status": "scheduled",
      "registrationRequired": false,
      "allDay": false,
      "registrationDeadline": "2025-12-05T03:00:00.000Z",
      "createdAt": "2025-12-13T00:16:15.000Z",
      "duration": 142,
      "notes": null,
      "updatedAt": "2025-12-13T00:16:15.000Z"
}
```
It has `registrationRequired` set to `false` while having a value in `registrationDeadline`

### Result
Will keep in mind regarding this inconsistency and work my way around it