# Testing

## Automated tests that run without a database
```bash
cd client && npm test     # 13: calculators, invoice/receipt totals
cd server && npm test     # 23: money, time-zone ranges, date anchoring, CSV safety, tokens, CSRF guard
```
## Integration tests (need a dedicated MySQL test DB)
`server/tests/integration/` (auth, data isolation, admin authorization, money/stock/concurrency, reports). **Written but never executed**: expect to fix test or app bugs on the first run.
```bash
cd server && cp .env.test.example .env.test       # database name must contain "test" (the harness refuses otherwise)
DATABASE_URL=<test url> npx prisma migrate deploy && npm run test:integration   # Node 20+
```
They cover: refresh rotation and reuse revocation; CSRF header; suspended-user lockout; 20 cross-business probes returning 404; attach-foreign-record attempts; 403 on every admin endpoint for non-admins; no overselling under 8 parallel sales; cancel restores stock once; invoice payment state machine; one-time quotation conversion; unique document numbers; dashboard/report totals; CSV formula safety.

## Manual checklist (not automated)
- Responsive: 360 px, 768 px, 1280 px on Home, tools, each app page, admin pages (tables scroll, menus work, no horizontal page scroll).
- PDFs: invoice/receipt/quotation (free tools and saved), report PDFs: long item lists (page breaks), NGN and USD, logo upload in free tools.
- Accessibility: keyboard-only through forms and menus; visible focus; screen-reader labels on icon buttons; colour contrast of gold text.
- SEO: unique titles per page, canonical, sitemap lists live URLs, Lighthouse on `/` and a tool page. Social previews need prerendering (client-side meta only today).

## Acceptance criteria (brief section 26) - honest status
"Impl." = code exists but was never run in a browser or against a database.
| Criterion | Status |
|---|---|
| Public pages and free tools; calculations | Calculations unit-tested; pages Impl. |
| Document generation/download without registration | Totals unit-tested; PDFs Impl. |
| NGN/USD formatting | Impl. |
| Register/login/reset; profile update | Impl.; integration-tested only on paper |
| Business data privacy | Integration tests written, not run |
| Sales, expenses, reports, summaries | Money/date logic unit-tested; rest Impl. |
| Inventory updates, reversal restores stock | Integration tests written, not run |
| Invoices, partial payments, balances | Calculation unit-tested; flow tests written, not run |
| Reports respect ranges and currency | Range logic unit-tested; rest Impl. |
| Admin protection | Integration tests written, not run |
| Responsive; accessibility | Not verified |
| Migrations reproducible | **Not met yet**: baseline migration not generated |
| No fake data/payments | By inspection: none |
| Setup and deployment docs | Written, unexecuted |
