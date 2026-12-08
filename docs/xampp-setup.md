# Running BizStarter on XAMPP (MySQL/MariaDB, user `root`, no password)

## Requirements
- **Node.js 20 or newer** (`node -v`).
- XAMPP with **MySQL started** in the Control Panel (Apache is not needed). XAMPP's database is **MariaDB**; BizStarter is written to work with it (no JSON column types).
- `server/.env` is already prepared: `DATABASE_URL="mysql://root:@127.0.0.1:3306/bizstarter"`, API on port **4000**, a dev-only JWT secret, and a dev admin (`admin@bizstarter.local` / `Admin-Dev-2026!`). **Change the admin password and never reuse these values in production.**

## First run (Windows: double-click `setup.bat`, then `start.bat`)
Or manually:
```bash
cd server && npm install
npx prisma migrate dev --name init   # creates the "bizstarter" database + all tables + prisma/migrations (commit it)
npm run seed                         # Free plan + the dev admin
npm run doctor                       # checks Node, .env, MySQL connection, tables
npm run dev                          # API on http://localhost:4000
# new terminal
cd client && npm install && npm run dev   # site on http://localhost:5173
```
Open **http://localhost:5173**. The browser only talks to port 5173; Vite forwards `/api/*` to the API (so there are no CORS or cookie problems in development). Keep `VITE_API_URL` empty in `client/.env`.

## Prove everything works
With both servers running: `cd server && npm run smoke`. It goes through the same path the browser uses (5173 -> proxy -> API -> MySQL) and checks: health, registration, session refresh, onboarding, product + stock, sale, overselling refusal, cancel + stock restore, expense, invoice + partial payment, quotation conversion, dashboard totals, all 7 reports, CSV export, public endpoints, 401/403 protection, admin login, logout. Every line is ✔ or ✘ with the reason. Send me the first ✘.

Optional deeper tests (use a separate empty database): create `bizstarter_test` in phpMyAdmin, then `npm run db:test:setup && npm run test:integration`.

## Inspecting data
phpMyAdmin (http://localhost/phpmyadmin) or `npm run db:studio` in `server/`.

## Troubleshooting
| Symptom | Fix |
|---|---|
| `P1012 schema validation` / any Prisma schema error | Run `npx prisma validate` in `server/` and send me the output. |
| `P1001 Can't reach database server` / doctor says nothing listens on 3306 | Start **MySQL** in XAMPP. If XAMPP shows port 3307, change it in `DATABASE_URL`. |
| `P1000 Authentication failed` / `Access denied` | Your root user has a password: `mysql://root:PASSWORD@127.0.0.1:3306/bizstarter`. |
| MySQL stops immediately in XAMPP | Port 3306 is used by another MySQL/service, or a corrupted `ibdata`; check XAMPP's log button. |
| `EADDRINUSE :4000` | Change `PORT` in `server/.env` **and** the proxy target in `client/vite.config.js`. |
| Browser shows "Cannot reach the server" | API not running; start `npm run dev` in `server/` and check the terminal. |
| Register works but you are logged out on refresh | Open the site via `http://localhost:5173` (not another hostname/IP), and keep `VITE_API_URL` empty. |
| `EPERM ... prisma` on Windows | Stop the running API, then rerun `npx prisma generate`. |
| Password-reset email | No SMTP in development: the reset link is printed in the API terminal. |
