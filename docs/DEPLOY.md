# V4 Cab — Deployment guide (free tiers)

Architecture: **Cloudflare Pages** (frontend) + **Render** (API) + **Neon**
(Postgres). All free to start. Demo names (Brixalabs accounts):
GitHub repo `v4-cab`, Render service `v4-cab-api`, Neon project `v4-cab`,
Cloudflare Pages `v4-cab`, subdomain `v4cab.brixalabs.in`.

> Client handover rule: for the real client launch, create the domain,
> Cloudflare, Render, Neon and GitHub resources in the **client's own
> accounts** and get invited as collaborator. Never ask a client for their
> Gmail password. The client pays domain/hosting directly.

Order matters: **Neon → Render → Cloudflare Pages** (each step needs the
previous step's URL/secret).

## 1. Neon (database)

1. neon.tech → New Project → name `v4-cab`, region **Singapore
   (ap-southeast-1)** to sit next to Render Singapore.
2. Copy the **connection string** (`postgresql://…?sslmode=require`).
   This is `DATABASE_URL`. Keep it secret — never commit it.
3. Nothing else to set up: the API creates tables and seeds demo data on
   first boot (`SEED_DEMO_DATA=true`, only when the vehicles table is empty).

Free-tier notes: ~0.5 GB storage, compute auto-suspends when idle (first
query after idle takes a second or two), limited compute hours per month.
Plenty for a cab listing site; upgrade is paid by the client if it grows.

## 2. Render (API)

Option A — Blueprint: Render dashboard → New → Blueprint → connect the
`v4-cab` GitHub repo. `render.yaml` in the repo root creates service
`v4-cab-api` (free plan, Singapore, root `server/`,
build `npm install --include=dev && npm run build`, start `npm start`,
health check `/health`).

Option B — Manual: New → Web Service → repo `v4-cab`, root directory
`server`, runtime Node, region Singapore, plan Free,
build `npm install --include=dev && npm run build`, start `npm start`,
health check path `/health`.

Environment variables (Render → service → Environment):

| Var | Value |
|---|---|
| `NODE_ENV` | `production` |
| `DATABASE_URL` | Neon connection string from step 1 |
| `JWT_SECRET` | Generate (Render can auto-generate) — long random |
| `ADMIN_USERNAME` | `admin` |
| `ADMIN_EMAIL` | Admin login email |
| `ADMIN_PASSWORD` | Strong password — **not** the local placeholder |
| `CLIENT_ORIGIN` | `https://v4cab.brixalabs.in` (add `,https://v4-cab.pages.dev` if needed) |
| `COOKIE_SAMESITE` | `none` (frontend and API are different sites) |
| `COOKIE_SECURE` | `true` |
| `SEED_DEMO_DATA` | `true` for first boot; can set `false` later |

Deploy, then verify: `https://v4-cab-api.onrender.com/health` →
`{"ok":true,"db":"postgres",…}` and `/api/vehicles` lists the seed vehicles.

Free-tier notes: the service **sleeps after ~15 min idle** (first request
then takes ~30–60s), and free instance hours (750/month) are **shared
across the whole Render workspace** — if Second Skin's API also runs free
in the same workspace, both draw from the same pool. UptimeRobot (step 4)
keeps it awake but also consumes those hours; watch the workspace usage.
Paid upgrade (client pays) removes sleep.

## 3. Cloudflare Pages (frontend)

1. Cloudflare dashboard → Workers & Pages → Create → Pages → connect the
   `v4-cab` GitHub repo, project name `v4-cab`.
2. Build settings: framework preset **Vite** (or manual):
   build command `npm run build`, output directory `dist`, root `/`.
3. Environment variable **before the first build** (Vite bakes env vars in
   at build time — changing it later needs a redeploy):
   `VITE_API_URL=https://v4-cab-api.onrender.com`
   (If forgotten, the build still falls back to that URL in code.)
4. Deploy → check the `*.pages.dev` URL: vehicles load, admin login works.
   SPA fallback is handled by `public/_redirects`; security/cache headers
   by `public/_headers` (both copied into `dist` automatically).
5. Custom domain: Pages project → Custom domains → add
   `v4cab.brixalabs.in` (Cloudflare creates the DNS record if the zone is
   in the same account). Then make sure Render `CLIENT_ORIGIN` includes
   `https://v4cab.brixalabs.in` exactly, and redeploy the API if changed.

## 4. UptimeRobot (keep API awake)

1. uptimerobot.com → Add monitor → HTTP(s) →
   URL `https://v4-cab-api.onrender.com/health`, interval 5 minutes.
2. Name it `V4 Cab API`.

Note the Render free-hours caveat above: pinging 24×7 uses ~730 h/month
for this one service. If the workspace also hosts Second Skin free, prefer
pinging only during business hours or upgrade one service.

## 5. Go-live checklist

- [ ] `/health` shows `"db":"postgres"`
- [ ] Admin login works on the live site (username and email)
- [ ] Admin → Settings: real phone, WhatsApp, address, service area
- [ ] Replace demo vehicles/photos/prices with the client's real ones
- [ ] Send a test inquiry from a phone → appears in Admin → Inquiries,
      WhatsApp opens with details prefilled
- [ ] `SEED_DEMO_DATA` can stay `true` (seeds only an empty DB) or set `false`
- [ ] Hand over admin credentials to the client; rotate `ADMIN_PASSWORD`
      and `JWT_SECRET` if they were shared during setup

## Local vs production database

Local dev uses SQLite (`server/data/v4cab.db`, auto-created, git-ignored).
Production uses Neon via `DATABASE_URL`. The same SQL runs on both
(`server/src/db.ts`); there is no migration tool — schema is created with
`CREATE TABLE IF NOT EXISTS` on boot, which is enough for this scope.
