# API (`/api/v1`)
Success: `{ "success": true, "data": ... }`. Error: `{ "success": false, "error": { "message", "code?", "fields?" } }`.
Statuses: 400 bad token, 401 unauthenticated, 403 forbidden/suspended/no business (`NO_BUSINESS`), 404 not found (also for other businesses' records), 409 state conflict, 422 validation, 429 rate limited.
Auth: `Authorization: Bearer <accessToken>`. Auth routes also need header `X-Requested-With: bizstarter`.
Business routes require a logged-in user with a business. Lists accept `page`, `pageSize` (max 100).

**Auth** `POST /auth/register|login|refresh|logout|forgot-password|reset-password`, `GET /auth/me`
**Business** `POST /businesses`, `GET|PATCH /businesses/current`, `PATCH /businesses/current/settings`
**Sales** `GET|POST /sales`, `GET /sales/:id`, `POST /sales/:id/payments`, `POST /sales/:id/cancel`
**Expenses** `GET|POST /expenses`, `GET|PATCH|DELETE /expenses/:id` (DELETE = reversal, body `{reason}`), `GET|POST /expense-categories`
**Inventory** `GET|POST /products`, `GET /products/summary`, `GET|PATCH|DELETE /products/:id`, `POST /products/:id/adjust-stock`, `GET /stock-movements`
**Customers** `GET|POST /customers`, `GET|PATCH|DELETE /customers/:id` (GET = profile with history and balances)
**Invoices** `GET|POST /invoices`, `GET|PUT|DELETE /invoices/:id` (PUT/DELETE drafts only), `POST /invoices/:id/issue|cancel|payments`
**Quotations** `GET|POST /quotations`, `GET|PUT /quotations/:id`, `POST /quotations/:id/status` (`SENT|ACCEPTED|REJECTED`), `POST /quotations/:id/convert`
**Reports** `GET /reports/dashboard`, `GET /reports/{sales|expenses|profit-loss|inventory|customers|outstanding|payments}`, `GET /reports/export?type=...&range=...` (CSV). Range: `today|week|month|year|custom&from=YYYY-MM-DD&to=YYYY-MM-DD`.
**Notifications** `GET /notifications`, `POST /notifications/read-all`, `POST /notifications/:id/read`
**Public** `GET /health`, `POST /contact`, `POST /analytics/tool-event`, `GET /public/tools`, `GET /public/posts`, `GET /public/posts/:slug`
**Admin (SUPER_ADMIN only)** `GET /admin/dashboard|users|businesses|tools|subscriptions|content|activity|settings`, `PATCH /admin/users/:id/status`, `PATCH /admin/tools/:slug`, `POST /admin/subscriptions/plans`, `PATCH /admin/subscriptions/plans/:id`, `POST|PATCH|DELETE /admin/content[/:id]`
