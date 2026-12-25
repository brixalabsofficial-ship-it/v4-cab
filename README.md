# V4 Cab

Mobile-first self-drive rental car website for **V4 Cab**: customers see available vehicles,
live availability status and clear per-day prices, then inquire directly by
**Call / WhatsApp**. No customer login, no online booking/payment — by design,
so it stays simple and cheap to run.

Admin panel lets the owner manage vehicles, flip availability in one tap,
see website inquiries, and edit business phone/WhatsApp/details.

## Stack

- **Frontend:** React 19 + Vite 6 + Tailwind CSS 4, framer-motion, SweetAlert2,
  react-hot-toast, lucide-react (same as the Second Skin template)
- **Backend:** Express + Node + TypeScript (`server/`)
- **Database:** SQLite locally (zero setup) and **Neon Postgres in production**
  via `DATABASE_URL`. One tiny hand-written SQL layer (`server/src/db.ts`) runs
  the same dialect-safe queries on both — no ORM, easy to debug.
- **Hosting (cheapest shape):** Cloudflare Pages (frontend, free) +
  Render free web service (API, Singapore) + Neon free Postgres.
  Demo targets: repo `v4-cab`, Render `v4-cab-api`
  (https://v4-cab-api.onrender.com), Neon project `v4-cab`,
  Pages `v4-cab` → https://v4cab.brixalabs.in. See `docs/DEPLOY.md`.

## Run locally

```bash
# terminal 1 — backend on http://localhost:4100
cd server
cp .env.example .env     # Windows: copy .env.example .env
npm install
npm run dev

# terminal 2 — frontend on http://localhost:5175
npm install
npm run dev
```

Or on Windows just double-click **`start-local.bat`** (installs first time,
starts both, opens the site).

- Website: http://localhost:5175
- Admin: http://localhost:5175/admin/login
  - Username: `admin` — Email: `admin@v4cab.in` — Password: `ChangeMe@123`
  - **Change these in `server/.env` before giving it to the client.**
- API health: http://localhost:4100/api/health

Ports 5175 / 4100 are chosen so V4 Cab can run next to Second Skin (5173 / 4000).

## Seed data

On first boot with an empty database the API seeds business settings
(placeholder phone `+91 90000 00000` — update in Admin → Settings) and
6 demo vehicles (Swift, Swift Dzire, Aura, Ertiga, Innova Crysta,
Tempo Traveller) with realistic Kerala per-km pricing and mixed availability.
Set `SEED_DEMO_DATA=false` to disable. Seeding only happens when the
vehicles table is empty, so real data is never overwritten.

Vehicle photos are image **links** (Admin → Vehicles → Photo link, with preview).
Direct upload is intentionally not included: it would need paid/cloud storage
keys, and link-based photos keep hosting free. Blank photo = clean placeholder.

## Environment variables

Frontend (`.env`, see `.env.example`):

| Var | Meaning |
|---|---|
| `VITE_API_URL` | API base URL, baked in at build time. Local dev defaults to `http://localhost:4100`; production builds fall back to `https://v4-cab-api.onrender.com` if unset. On Cloudflare Pages set it **before** building. |

Backend (`server/.env`, see `server/.env.example`):

| Var | Meaning |
|---|---|
| `PORT` | API port (4100 local; Render sets its own) |
| `NODE_ENV` | `development` / `production` |
| `CLIENT_ORIGIN` | Frontend origin(s) allowed by CORS, comma-separated. Production: `https://v4cab.brixalabs.in` |
| `COOKIE_SAMESITE` / `COOKIE_SECURE` | Admin cookie settings. Cross-site (Pages + Render): `none` / `true`. Local: `lax` / `false` |
| `ADMIN_USERNAME` / `ADMIN_EMAIL` / `ADMIN_PASSWORD` | Admin login (username **or** email + password) |
| `JWT_SECRET` | Long random secret for admin sessions |
| `DATABASE_URL` | Empty = local SQLite file. Set to Neon Postgres URL in production |
| `SEED_DEMO_DATA` | `true` seeds demo data on first boot (empty DB only) |

## Brand assets

Clean geometric **V4 monogram** (bold V stroke + integrated 4) + wordmark,
charcoal `#141414` + amber `#F5B301`, designed as vector geometry in code —
no AI image generation, no gradients, no clip-art.

`public/brand/`: `logo.svg`, `logo-dark.svg`, `logo-white.svg`,
`logo-mark.svg`, `logo-mark-white.svg`, transparent PNGs
(mark 512/1024, lockup 1024/2048, dark + white), `og-image.svg`.
Plus `public/favicon.svg`, `favicon.ico`, `favicon-32.png`,
`apple-touch-icon.png`, `og-image.png` (1200×630).

## Design principles applied

Mobile-first (360–430px first, ≥48px tap targets, no horizontal scroll,
thumb-zone glass bottom bar: Call / WhatsApp / Vehicles; admin uses a drawer
+ cards, never wide tables). SHIBLI's 9 UI/UX principles:

1. **Pulse to confirm** — pulse ring on inquiry success, status badge after an
   availability toggle, tap-scale on primary buttons.
2. **Expand the same element** — tapping a vehicle card expands that same card
   (framer-motion shared `layoutId`) into the detail + inquiry sheet.
3. **Crossfade icons with blur** — menu/close, filter, password eye, show/hide
   icons crossfade with blur (`CrossfadeIcon`).
4. **Rubber band past the edge** — spring physics (not linear) on sheets,
   drawer and modals; inquiry sheet is drag-to-dismiss with elastic overshoot.
5. **Reveal with masks** — hero and vehicle images reveal via `clip-path`
   mask on scroll into view.
6. **Stage the focus** — staggered hero entrances, background dims + blurs
   when a sheet opens, one focal CTA per view.
7. **Fitts's Law** — big thumb-reachable Call/WhatsApp/Inquire buttons,
   mobile bottom bar, sticky inquiry CTA inside the vehicle sheet.
8. **Hick's Law** — few choices at a time: type chips + "Available now" first,
   extra filters behind one button, one primary action per card, short form.
9. **Doherty Threshold** — feedback under ~400ms: skeleton loaders on every
   fetch, optimistic availability/inquiry-status updates, instant
   toast/spinner on every action.

All animation respects `prefers-reduced-motion`.

## Tests

```bash
npm run build && npm run lint && npm test     # frontend
cd server && npm run typecheck                # backend types
cd server && npm run smoke                    # API smoke test (server must be running)
```

## Docs

- `docs/DEPLOY.md` — Neon + Render + Cloudflare Pages + UptimeRobot, step by step
- `docs/CLIENT-CHECKLIST.md` — details to collect from V4 Cab
- `QUOTATION.md` — draft quotation for SHIBLI to confirm before sending
