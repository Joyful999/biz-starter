# BizStarter

**Start here: `START-HERE.md`** (two terminals: `server/` = backend, `client/` = frontend).
XAMPP details and troubleshooting: `docs/xampp-setup.md`.

# BizStarter — Simple tools. Smarter business.
Built by CodeKing. Monorepo: `client/` (React + Vite + Tailwind), `server/` (Express + Prisma + MySQL).

## Run
```bash
cd client && npm install && npm run dev      # http://localhost:5173
cd server && cp .env.example .env && npm install && npm run dev   # http://localhost:4000/api/v1/health
cd client && npm test                         # calculator unit tests
```
## Phase 1 status
Done: scaffold, design tokens, responsive nav/footer, homepage, tools directory, 5 calculators (profit, markup, VAT, discount, break-even), Express security baseline, minimal Prisma schema.
Done also: invoice, receipt and quotation generators (live preview, jsPDF download, logo upload).
Also done: all public pages (blog structure, contact form), SEO component, JSON-LD, tool FAQs, sitemap/robots script, anonymous tool analytics.
Not done: full Prisma schema (Phases 2-6). Pages are SEO-tagged client-side only; add prerendering for social-share previews.
Not yet verified: `npm install`, Vite build and browser rendering (no network in the build sandbox).

## Phase 2 (in progress)
Done (backend, untested against a live DB): full 23-model Prisma schema; auth (register, login, logout, refresh with rotation + reuse detection, me, forgot/reset password); business onboarding/profile/settings API; audit logging; seed script (Free plan + super admin).
Also done (frontend, not run in a browser): login/register/forgot/reset pages (React Hook Form + Zod), in-memory access token with silent refresh, route guards, 3-step onboarding wizard, /app shell with navigation, business settings page.
Not done: module pages (sales etc. are 'coming soon' placeholders), clearing optional fields in settings, admin routes.
Setup: `cd server && cp .env.example .env` (set DATABASE_URL, JWT_ACCESS_SECRET, CLIENT_URL) then `npx prisma migrate dev --name init && npm run seed`.
Production note: Vercel + Railway are cross-site, so the refresh cookie uses SameSite=None; Secure. A same-domain setup (e.g. api.yourdomain.com) is safer.

## Phase 3 (in progress)
Done (not run against a live DB/browser): sales API (create with items, partial payments, later payments, cancel with payment voiding + stock restore, search/date/status filters, atomic per-business numbering); expenses API (CRUD, reversal instead of delete, custom categories, filters, totals); dashboard report API (range filters in the business time zone, trends, payment-method split, outstanding, low stock); frontend pages for sales, expenses and the dashboard (Recharts); receipt PDF from a saved sale.
Tests: `cd server && npm test` (money + time-zone range logic, 10 tests).
Known limits: estimated profit = sales excl. tax - expenses (no cost-of-goods); tax is added on top (the 'prices include tax' flag is stored but not applied yet); sales have no customer picker until Phase 4; run `npx prisma migrate dev` is required for the new tables to be queried by raw SQL (Sale, Product).

## Phase 4 (in progress)
Done (not run against a live DB/browser): products API (CRUD, soft delete, SKU uniqueness, opening stock, adjust-stock IN/OUT with reasons, summary, filters incl. low-stock), stock-movement history, low-stock notifications (on crossing the alert level) with a bell in the app header, customers API (CRUD, soft delete, profile with purchase history, invoices, outstanding balance), inventory and customer pages, product/customer pickers in the sale form.
Known limits: pickers load the first 100 products/customers (search-as-you-type picker is a later improvement); notifications are in-app only (no email); stock can't go negative (no configurable policy yet); customer outstanding includes issued invoices, which exist from Phase 5.

## Phase 5 (in progress, part 1)
Done (not run against a live DB/browser): invoices (draft, edit draft, issue, record payments as separate records, mark fully paid, cancel unpaid, delete drafts, derived overdue status, per-business numbering), quotations (draft, edit, sent/accepted/rejected, derived expiry, one-time conversion of accepted quotations to a draft invoice), list/detail/form pages with filters, invoice and quotation PDFs generated in the browser.
Also fixed: date-only inputs are anchored to the business time zone (previously off by a day for US businesses); default dates use local time.
Deviation: PDFs are generated client-side with jsPDF, so there is no server `/invoices/:id/pdf` endpoint.
Reports (part 2): sales, expenses, estimated profit & loss, payment summary, customer activity, inventory snapshot, outstanding invoices; shared data shape rendered as table, CSV (server, formula-injection safe, audited) and PDF (browser). Phase 5 code-complete; verification pending.

## Phase 6 (in progress)
Done (not run against a live DB/browser): `/api/v1/admin/*` (every route behind authenticate + SUPER_ADMIN, role re-checked in the DB per request): dashboard stats, user search + suspend/activate (not self, not other admins; suspension revokes sessions), business metadata list (no financial data), tool publish/unpublish with 30-day usage, plan management (structure only), blog content CRUD, audit log, read-only settings. Public `/api/v1/public/tools|posts` feed the site (unpublished tools hidden, fail-open; admin posts render as plain text). Entitlement service stub (`server/src/services/entitlements.js`, everything allowed at launch). Admin UI under /admin; admins are redirected there on login.
Creating the first admin: set ADMIN_EMAIL / ADMIN_PASSWORD (12+ chars) in server/.env and run `npm run seed`.
Not done: tests for admin authorization and business data isolation (Phase 7).

## Phase 7 (code-complete: tests written, deployment prepared, NOT verified)
Done: security self-review with fixes (CSRF header, header-injection, noindex); integration test suite (auth, isolation, admin, money/stock/concurrency, reports) that refuses to run on a non-test DB; Vercel/Railway config; docs in `docs/` (architecture, database, api, deployment, security-review, testing).
Honest status: only the pure-logic unit tests (client 13, server 23) have ever been executed. Nothing has run against MySQL or in a browser. See `docs/testing.md` for the acceptance matrix and `docs/security-review.md` for known gaps. First steps for you: generate the baseline migration, run both test suites, then walk the manual checklist.
