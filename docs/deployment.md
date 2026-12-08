# Deployment (Vercel + Railway + MySQL)
Nothing here has been executed yet. Treat it as a checklist and expect to adjust.

## 0. Before anything
1. Generate and commit the Prisma baseline migration (see database.md).
2. Run the tests (testing.md). 3. Run `npm audit` in both packages and review.

## 1. Database
Any MySQL 8 provider. Enable automated daily backups and **do a test restore before launch**. Fallback: scheduled `mysqldump` to off-platform storage. Use a least-privilege DB user.

## 2. API on Railway (root directory `server`)
`railway.json` runs `prisma migrate deploy` then the server; health check `/api/v1/health` (it does not test the DB).
Variables: `NODE_ENV=production`, `DATABASE_URL`, `JWT_ACCESS_SECRET` (random, 48+ chars), `CLIENT_URL` (exact web origin, no trailing slash), Brevo SMTP settings (`SMTP_HOST=smtp-relay.brevo.com`, `SMTP_PORT=587`, `SMTP_USER`, `SMTP_PASS`, `SMTP_FROM`), and `CLOUDINARY_URL` for authenticated business-logo uploads. Get the Cloudinary URL from its dashboard in the form `cloudinary://API_KEY:API_SECRET@CLOUD_NAME`; keep it secret and add it as a Railway variable. Contact-form messages go to `lemabarijoyful@gmail.com` by default; set `CONTACT_TO` to override.
First admin: temporarily set `ADMIN_EMAIL`, `ADMIN_PASSWORD` (12+ chars), run `npm run seed` once, then **remove `ADMIN_PASSWORD`**. Configure SMTP to send welcome emails, password resets, and contact-form messages.

## 3. Web on Vercel (root directory `client`)
Variables: `VITE_API_URL` (API origin), `VITE_SITE_URL` and `SITE_URL` (public URL; the build writes `sitemap.xml`/`robots.txt` from `SITE_URL`), `VITE_CODEKING_URL` (optional). `vercel.json` adds SPA rewrites and security headers.

## 4. Cookies: use one registrable domain
The refresh cookie is `SameSite=None; Secure` for cross-site setups, but browsers increasingly block third-party cookies, and `*.vercel.app` + `*.railway.app` are different sites: sessions may fail to persist (Safari especially). **Serve web and API from the same parent domain** (e.g. `app.example.com`, `api.example.com`) and set `CLIENT_URL` accordingly.

## 5. Monitoring and operations
Uptime monitor on `/api/v1/health` plus one on the homepage; Railway log alerts; error tracking (e.g. Sentry) is not integrated. Review the admin audit log weekly. Rotate `JWT_ACCESS_SECRET` if leaked (logs everyone out of access tokens; refresh tokens are DB-backed).

## 6. Post-deploy smoke test
Register -> onboarding -> sale -> expense -> invoice + payment -> report CSV/PDF -> admin login -> suspend a test user. Confirm `/app` and `/admin` are not indexed.
