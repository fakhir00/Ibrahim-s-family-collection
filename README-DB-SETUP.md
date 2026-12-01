# Ibrahim's Family Collection — Database & Admin Login Setup

> SUPERSEDED 2026-12-01: the store now uses **Turso** (libSQL), not Vercel
> Postgres. `TURSO_DATABASE_URL` + `TURSO_AUTH_TOKEN` are set in Vercel
> (Production + Preview + Development) and the code in `lib/db.ts` reads
> them. Do NOT follow the Postgres steps below — they are kept for history
> only. The admin-login part (Part 2) still applies.

One-time setup, in two parts. **No passwords or keys are written in this file**
— only the *names* of the env vars. The actual values live in the Vercel
Dashboard (already set there) and in the local `.env.local` file (gitignored).

## Part 1 — Connect a real database (one step in the Vercel Dashboard)

The code already supports Postgres: when `DATABASE_URL` is set, products,
orders and settings live in Postgres tables (auto-created on first use and
seeded with the current 24 products + store settings). When it is not set,
the store keeps using the old JSON-file/memory fallback — nothing breaks.

**Why this is a dashboard step:** Vercel storage creation is *not* available
through the Vercel REST API with this token. Tried 2026-11-30 and recorded:
`GET /v1/storage/stores` works (returns an empty list), but
`POST /v1/storage/stores` for `postgres`, `kv` and `blob`, and
`POST /v2/storage/stores`, all return `404 {"error":{"code":"not_found"}}`.
Storage must be created in the Dashboard (or via the Vercel Marketplace).

**Steps (user, ~5 minutes):**

1. Open the Vercel Dashboard → project **ibrahim-family-collection**
   (https://ibrahim-s-family-collection.vercel.app) → **Storage** tab.
2. Click **Create Database** (or **Create** → **Postgres**).
   - Name suggestion: `ibrahim-family-collection-db`
   - Region: pick the closest to Pakistan (e.g. Singapore `sin1`, if offered).
3. When asked which project to connect, choose
   **ibrahim-family-collection** and confirm. Vercel will add the
   `DATABASE_URL` env var (plus `POSTGRES_URL` etc.) to the project
   automatically.
4. **Redeploy** the project (Deployments → latest → ⋯ → Redeploy), so the
   new env var is picked up. Env vars only apply to deployments made
   *after* they are set.
5. Done — no code change needed. First visit after the redeploy creates the
   tables (`products`, `orders`, `settings`) and seeds them. Check the live
   site loads and the Admin panel shows 24 products.

**Do NOT** paste any database password into chat or into a file. The
`DATABASE_URL` is created and stored by Vercel itself in step 3.

> Note: the leaked CrawlGap Neon password found in public git history was
> **not** reused here. If a Neon database is ever used for this store, create
> a brand-new one with a fresh password.

## Part 2 — Admin login (already set up)

The admin area (`/admin`) is protected by a password login
(`/admin/login`). Sessions last 12 hours (cookie `ifc_admin`, httpOnly,
SameSite=Lax, Secure in production).

Env vars (already set in Vercel for production + preview + development,
2026-11-30, via the Vercel API — they take effect on the next deployment):

| Env var | What it is |
| --- | --- |
| `ADMIN_PASSWORD_HASH` | scrypt hash of the admin password (`scrypt:v1:<salt hex>:<key hex>`) — never the password itself. **Use the scrypt format, not bcrypt:** a bcrypt hash (`$2b$12$…`) stored in a `.env.local` file is mangled by Next.js's dotenv-expand (`$…` segments are treated as variable references), so no password would ever verify locally. |
| `ADMIN_SESSION_SECRET` | Random secret used to sign session cookies (32+ chars) |
| `DATABASE_URL` | Set automatically when you create the Postgres store (Part 1) |

**Local development** — create `.env.local` in the repo root (gitignored,
never commit it) with the same three names:

```text
ADMIN_PASSWORD_HASH=<scrypt hash, format scrypt:v1:<salt hex>:<key hex>>
ADMIN_SESSION_SECRET=<random string, 32+ characters>
DATABASE_URL=<postgres connection string, only when testing against a real DB>
```

The scrypt hash is produced by the app itself (`hashPassword` in
`lib/auth.ts`, used by the Admin panel's change-password form). Never paste
a bcrypt hash (`$2b$…`) into `.env.local` — see the table above.

To rotate the password later: change it from the Admin panel
(Settings tab → "Change Admin Password", needs the current password, new
password 12+ characters). When a database is connected the new hash is saved
in the database and takes effect immediately. Without a database, update
`ADMIN_PASSWORD_HASH` in the Vercel Dashboard (Settings → Environment
Variables) and redeploy — the old password keeps working until then.

To rotate the session secret: change `ADMIN_SESSION_SECRET` in the Vercel
Dashboard and redeploy (this signs out all current sessions).

## What is protected

- `/admin` (except `/admin/login`) redirects to `/admin/login` when logged out.
- `GET /api/orders` (order list) and all writes — `POST/PUT/PATCH/DELETE` on
  `/api/products`, `/api/orders`, `/api/settings`, and
  `/api/admin/change-password` — return `401` without a session.
- Public, no login needed: `GET /api/products`, `GET /api/settings`,
  `GET /api/orders/[id]` (track-order lookup), `POST /api/orders`
  (customer checkout), `POST /api/auth/login` and `/api/auth/logout`.

## Known limitation

The `new-arrivals` and `sale` pages still read the old synchronous store
(`getStore()` in `lib/store.ts`), so when `DATABASE_URL` is set they show
the seed catalog rather than DB edits. Product/order/settings API routes and
the Admin panel all use the database. Migrating those two pages to the async
store is a follow-up change.
