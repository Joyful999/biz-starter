# Security review (self-review of the code, not a penetration test)

## Fixed during review
- **CSRF on cookie endpoints**: refresh/logout/login/register now require a custom header, forcing a CORS preflight that only `CLIENT_URL` passes (unit-tested).
- **Email header injection**: line breaks stripped from the contact-form subject.
- Prisma CLI moved to runtime dependencies so `migrate deploy` works on Railway.
- `/app` and `/admin` pages emit `noindex`.

## In place
Passwords: bcrypt cost 12, constant-time-ish login, generic errors. Sessions: 15 min access token in memory, rotating hashed refresh tokens with family revocation, password reset revokes all sessions. Authorization: role and status re-read from the DB per request; business scope derived from membership only; every query filters `businessId`; admin routes behind `SUPER_ADMIN`. Input: Zod on every route, 1 MB body limit, parameterised raw SQL only. Output: no raw HTML rendering anywhere (admin posts render as text), no browser storage of tokens. Platform: Helmet, restrictive CORS, rate limits (global, auth, contact, analytics), generic 500s, audit log for sensitive actions. Public document generation is client-side, so it has no server endpoint to abuse.

## Known gaps (not fixed)
| Gap | Impact / suggestion |
|---|---|
| No email verification | Anyone can register with any address. Add verification before enabling email features beyond reset. |
| No change-password or profile-edit endpoint | Spec "account profile" is display-only today. |
| No Content-Security-Policy on the frontend | Add a tested CSP (jsPDF needs blob/data handling). |
| Registration reveals existing emails | Common trade-off; can be hidden with email-based flows. |
| Access tokens live up to 15 min after logout | Acceptable; shorten if needed. |
| No account lockout beyond per-IP limits; in-memory rate limiter | Use a Redis store if the API runs on several instances. |
| Admins have no 2FA | Strongly recommended before launch. |
| Health check does not test the DB | Add a deep check for uptime monitoring. |
| Audit log stores no IPs | Privacy trade-off; revisit for compliance needs. |
| Dependencies not audited; no lockfiles committed | Run `npm install`, commit lockfiles, run `npm audit`. |
| Privacy Policy and Terms are drafts | Need legal review (Nigerian data-protection law). |
