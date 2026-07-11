# Kuara Banco

Kuara is a Paraguayan neobank concept: a marketing site plus a full web banking app, implemented in **React + TypeScript** on the front end and a **real Express + Prisma backend** on the back end.

## Architecture

- **Frontend** (`src/`): React 19 + TypeScript + Vite, React Router with an auth guard on `/app/*`.
- **Backend** (`server/`): Express + TypeScript + Prisma. SQLite by default (zero config, one file, real persistence) — swap `provider` in `server/prisma/schema.prisma` to `postgresql` and point `DATABASE_URL` at a real instance to move to production, no other code changes needed.
- **Auth**: real registration/login, bcrypt password hashing, JWT access tokens (15 min) + rotating refresh tokens stored (hashed) in the database so they can be revoked. Rate-limited auth endpoints, helmet, CORS.
- **Money movement**: every balance-changing operation (transfers, payments, card charges, investments, loans, savings pockets, currency exchange) runs inside a Prisma `$transaction`, so a crash mid-operation can't leave an account debited without the matching credit. Every operation writes an audit log row.
- **Two modes, one frontend**: if `VITE_API_URL` is set at build/dev time, the app talks to the real backend. If it's unset, the app runs the original 100%-client-side demo (state in `localStorage`) — this is what's deployed to GitHub Pages, since a static host can't run a Node backend. Same UI, same `useBank()` hook, different data source (`src/context/BankContext.tsx` picks the implementation).

## Running locally (full stack, real backend + database)

```bash
# 1. Backend
cd server
npm install
cp .env.example .env
npm run prisma:migrate   # creates dev.db and applies the schema
npm run seed              # demo@kuara.com.py / demo1234, staff@kuara.com.py / staff1234
npm run dev                # http://localhost:4000

# 2. Frontend (new terminal, repo root)
npm install
echo "VITE_API_URL=http://localhost:4000" > .env.local
npm run dev                # http://localhost:3000
```

Log in with `demo@kuara.com.py` / `demo1234` (or your own document/email — login accepts either), or open **/registro** to create a brand-new real account (real bcrypt hash, real row in the database, a starter Gs account + debit card).

The staff/admin portal at `/admin` requires a `staff`-role account (`staff@kuara.com.py` / `staff1234` from the seed) and is authorized server-side — an ordinary customer token gets a 403 even if they find the URL.

## Running the demo only (no backend)

```bash
npm install
npm run dev
```

Any document + password (4+ characters) logs in; all state lives in `localStorage` under `kuara-bank-v3`. This is the mode GitHub Pages deploys.

## Backend tests

```bash
cd server
npm test        # vitest: finance math + a real register→transfer→balance-check flow against a live transaction
```

## What's real vs. what's still local-only

Fully backed by the database in remote mode: accounts, movements/statements, transfers, service/QR/card payments, card freeze/limits/virtual cards, fixed-term deposits, loans (request + installments), savings pockets (cajitas), currency exchange, notifications, support tickets, staff approval workflow for limit increases / additional cards / disputed charges / manual loans, a Kuara Empresas portal with its own accounts/login, Kuara+ points, SWIFT international wires, SIP (alias, Pagame payment requests, refunds), PIX (pay/collect by key — a real cross-account credit when the key belongs to another Kuara user), and Fondos Mutuos / Casa de Bolsa / Seguros / Ahorro Programado.

**Remote-mode-only pages**: SIP, PIX, SWIFT, Fondos Mutuos, Casa de Bolsa, Seguros, and Ahorro Programado call the API directly instead of going through `useBank()`, so they only work with a backend connected (`VITE_API_URL` set) — in the local demo mode they show a message explaining that. This was a deliberate scope cut: extending the shared local/remote interface for five new product types would have doubled the surface area for a fallback mode that exists mainly for the static GitHub Pages deploy.

**Ahorro Programado has no scheduler yet**: a rule gets created, but nothing runs it automatically — there's a manual "Ejecutar ahora" button standing in for what a cron/worker would do in production. Same caveat as scheduled transfers below.

Still local-only (documented, not silently broken): the demo's "reset data" button (there's nothing to reset once your data lives in a real database — an admin would delete the row).

## Structure

```
src/                        frontend
  context/
    bankTypes.ts             shared types + the BankContext + useBank()
    LocalBankContext.tsx      demo implementation (localStorage)
    RemoteBankContext.tsx     real implementation (fetch → Express API)
    BankContext.tsx           picks one of the above based on VITE_API_URL
  api/client.ts               fetch wrapper: bearer token, transparent refresh-on-401
  pages/                       marketing site + banking screens (unchanged UX)
server/                     backend
  prisma/schema.prisma        User, Account, Movement, Card, PlazoFijo, Loan, Pocket,
                               ScheduledTransfer, AdminRequest, TicketSoporte,
                               RefreshToken, AuditLog, PaymentRequest, ReglaAhorro,
                               FondoHolding, Posicion, PolizaContratada…
  prisma/seed.ts               demo + staff accounts
  src/routes/                  auth, me, transfers, payments, cards, investments,
                               loans, pockets, misc (exchange/scheduled/tickets), admin,
                               sip, pix, swift, productos (fondos/bolsa/seguros/ahorro)
  src/middleware/              requireAuth, requireStaff, error handler
  src/lib/                     finance math, JWT/refresh-token helpers, audit log, catalogs
```

## Security notes for anyone taking this further toward production

- Amounts are stored as `Float` in SQLite for parity with the original client-side math; before handling real money, migrate to integer minor units (centavos) or Postgres `numeric` to remove float rounding risk.
- Refresh tokens are stored as SHA-256 hashes and rotated on every use; access tokens are short-lived JWTs. For a real deployment, move both tokens to httpOnly cookies instead of `localStorage` to reduce XSS exposure.
- Set real `JWT_ACCESS_SECRET` / `JWT_REFRESH_SECRET` values (`openssl rand -hex 32`) outside of local dev — the checked-in `.env.example` defaults are intentionally insecure placeholders.
- The rotating "security token" shown in the UI (used to authorize high-risk operations when "auto-token" is off) is generated with the same deterministic 30-second formula on both client and server, so the server never trusts the client's copy — it recomputes and compares.

## Ideas / backlog for further iteration

- Spending categorization + charts on top of `movement.c` (category), monthly budgets (`Budget` model already scaffolded in the schema, no endpoints yet).
- 2FA via TOTP for login, not just for high-risk transaction authorization.
- KYC document upload (selfie / ID photo) is currently simulated with checkboxes in the onboarding modal — a real flow needs file storage and a review queue.
- Recurring/scheduled transfers currently only get created; nothing executes them on their date yet (needs a cron/worker).
- Push/email notifications — today notifications are in-app only, polled via `GET /api/me`.
