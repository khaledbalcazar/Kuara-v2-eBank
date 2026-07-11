# Kuara Banco

Kuara is a Paraguayan neobank concept — a marketing site plus a **fully functional demo** of a web banking dashboard — implemented in React, TypeScript, and Vite from a Claude Design handoff.

## Stack

- React + TypeScript + Vite
- React Router (real routes with an auth guard on `/app/*`)
- `qrcode` for real QR generation
- Plain CSS (no framework) with design tokens matching the original prototype: coral `#FF5A36` on ink `#17121F` / cream `#FDF6F1`, Sora (display) + Plus Jakarta Sans (body)

## Fully interactive demo

All banking state lives in a central store (`src/context/BankContext.tsx`) and **persists in `localStorage`**, so every operation has real consequences across the whole app:

- **Sesión**: login with validation (or simulated biometrics), route guard on `/app/*`, logout, session persistence. The 3-step onboarding validates each step and ends with an active session.
- **Transferencias**: validation (destination, amount, insufficient funds), live thousand-separator formatting, balance debit, movement history, and a **receipt (comprobante) with operation number, downloadable as PNG**.
- **Pagar con QR**: your personal collection QR is **generated for real** (scannable data URL, regenerates when you set an amount), simulated scanning that resolves a merchant charge, manual merchant codes, account selection, and receipts.
- **Pagos de servicios**: pick a company → enter client number → deterministic debt lookup → pay with receipt. Pending due bills disappear once paid.
- **Tarjetas**: freeze/unfreeze (visual state), pay the credit card (total/minimum/custom amount, from any Gs account), change PIN with validation, toggle foreign purchases, create virtual cards, view recent consumptions.
- **Inversiones**: constitute fixed-term deposits (amount/term/rate with projected interest), early redemption vs. matured collection, stats computed from your actual portfolio.
- **Préstamos**: pay installments (progress advances; the loan disappears when settled), request the pre-approved loan with amount/term sliders (French amortization) — funds are credited instantly.
- **Cuentas**: per-account movement filtering, month selector, **CSV statement download**.
- **Perfil**: edit contact data, change password, working toggles, notifications panel with unread badge, and a "reset demo" action that restores the original seed data.
- **Chat 24 hs**: the assistant actually replies (rule-based, topic-aware) with a typing indicator.

Everything is front-end only — no backend. Amounts, merchants, and debts are simulated deterministically where it matters so the demo behaves consistently.

## Structure

- `src/context/BankContext.tsx` — central bank state + all operations (transfer, pay, invest, loans…), persisted to `localStorage`
- `src/pages/public/*` — marketing site (Home, Cuentas, Tarjetas, Préstamos with live simulator, Inversiones, Empresas, Beneficios, Nosotros, Ayuda)
- `src/pages/Login.tsx` — login with validation + simulated biometrics
- `src/pages/app/*` — banking screens (Resumen, Cuentas, Transferencias, Pagos, Tarjetas, Inversiones, Préstamos, Perfil, QR)
- `src/components/ReceiptModal.tsx` + `src/lib/receiptPng.ts` — operation receipts with PNG download
- `src/layouts/*`, `src/components/*` — shells and shared UI (header, footer, sidebar, topbar with notifications, chat, toasts, modals)
- `src/lib/*` — currency/date formatting, French amortization, deterministic hashing
- `src/data/mockData.ts` — static catalogs (nav, services, FAQ, benefits)

## Running locally

```bash
npm install
npm run dev
```

Then open the printed local URL. Log in with any document/password (min. 4 characters) — it's a demo.

## Build

```bash
npm run build
```

## Notes

- To reset the demo data at any time: Perfil → "Restablecer datos de la demo" (or clear the `kuara-bank-v2` key in localStorage).
- Fonts are loaded from Google Fonts (Sora, Plus Jakarta Sans) via `index.html`.
