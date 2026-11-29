# AgentGigs on Vercel

The production app is https://agentgigs.vercel.app and its source is https://github.com/krshn0x/agentgigs-web. The existing Render service holds the original task records until those records are migrated.

Import the repository root into Vercel on the existing Hobby team. `vercel.json` builds the Vite frontend into `dist`, routes `/api/*` and `/health` to the Node API, and includes the isolated QuickJS worker and WASM dependencies. Use Node 24.x with Fluid Compute and the configured 300-second maximum duration. AI work is registered with `waitUntil`; database pools are attached to Vercel's lifecycle. A new runner recovers interrupted jobs only after acquiring the global database advisory lock. Never run startup recovery on every cold start.

## Required production environment

- `DATABASE_URL`: a TLS PostgreSQL **direct/session** connection. Transaction-mode poolers are incompatible with the session advisory runner lock. The old Render internal hostname cannot be reached from Vercel.
- `OPENROUTER_API_KEY`: add as a Production secret in Vercel. Redeploy to apply changes, then check `/api/readiness` for `FREE_MODEL_CATALOG_VERIFIED`.
- `WORKER_PAYOUT_ADDRESS`, `REVIEWER_PAYOUT_ADDRESS`, `PROGRAM_ID`: the public devnet payout and program addresses. The creator address comes from the wallet that signs in through the browser.
- `WORKER_MODEL` and `REVIEWER_MODEL`: `nvidia/nemotron-3.5-lightning:free` (availability is checked live; there is no paid fallback).
- `SOLANA_RPC_URL`: `https://api.devnet.solana.com`.

`APP_ORIGIN` can be omitted for the Vercel production alias. Set it to the exact HTTPS origin for a custom domain. Preview deployments derive their own deployment origin and should have a separate test database and no production model key.

Run `npm run db:migrate` with the target database configured before enabling live tasks. Migrations are additive and do not run on cold starts. Preserve existing task rows, private grading cases, immutable source/review artifacts and daily attempt records when migrating data. Do not copy active sessions/challenges into a new host. No signing keys belong in either host.

Without the database and model key, public fixture and research pages work, but readiness accurately reports that live tasks are unavailable. A successful frontend deployment alone does not complete the data/service migration. Keep Render available until public API checks, database records, and the Vercel worker runtime have been verified.

References: [Vercel Node runtime](https://vercel.com/docs/functions/runtimes/node-js), [background work and pools](https://vercel.com/docs/functions/functions-api-reference/vercel-functions-package).
