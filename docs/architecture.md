# Architecture
Modular monolith in a monorepo. No microservices.

- **client/** React 18 + Vite + Tailwind. Routing: React Router. Forms: React Hook Form + Zod. Charts: Recharts. PDFs: jsPDF (in the browser).
- **server/** Express (ES modules) + Prisma + MySQL. Feature modules under `src/modules/<feature>/` (validators, service, routes). Shared helpers in `src/utils`, cross-cutting middleware in `src/middleware`.

## Request flow (business data)
`authenticate` (JWT, user re-read from DB: role + status) -> `loadBusiness` (business from the user's membership, never from the request) -> `validate` (Zod) -> service (all queries include `businessId`) -> JSON `{ success, data }`.

## Key decisions
- **Browser-side calculation and PDF generation** for free tools and saved documents: anonymous financial data never reaches the server. Deviation from the brief: there is no server `/invoices/:id/pdf`.
- **Money** is integer minor units in code (`utils/money.js`) and `DECIMAL(14,2)` in MySQL. Every record keeps its own ISO currency; no conversion anywhere.
- **Concurrency**: per-business document numbers use a row-locked counter; stock uses conditional updates (`stockQty >= qty`), so overselling and negative stock are impossible; payments use optimistic guards on `amountPaid`.
- **Derived statuses**: invoice "overdue" and quotation "expired" are computed from dates on read (no background job to fail).
- **Dates**: date-only inputs are anchored to midnight in the business time zone (`normDate`); ranges are `[start, end)` in that zone (`resolveRange`).
- **Soft deletion / reversals**: sales are cancelled, expenses reversed, payments voided; customers, products, drafts are soft-deleted. Nothing financial is hard-deleted.
- **Auth**: 15-minute access token held in memory; 7-day rotating refresh token in an HttpOnly cookie (stored hashed, reuse detection revokes the family); CSRF header required on auth routes.
- **Entitlements**: `server/src/services/entitlements.js` is the single place feature access will be decided. At launch everything is allowed.
- **Admin**: same login; `SUPER_ADMIN` role enforced server-side on every `/admin` route.
