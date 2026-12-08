# BizStarter backend (`server/`)
Express + Prisma + MySQL/MariaDB. API at `http://localhost:4000/api/v1`.

```bash
npm install                          # once
npx prisma migrate dev --name init   # once: creates the database + tables (XAMPP MySQL must be running)
npm run seed                         # once: Free plan + admin account from .env (safe to repeat)
npm run dev                          # every time (npm start also works)
```
Config is in `.env` (XAMPP defaults already set: user `root`, no password, database `bizstarter`).
Other commands: `npm run doctor` (diagnose), `npm run smoke` (end-to-end check; frontend should also be running), `npm test` (unit tests), `npm run db:studio` (browse data).
API reference: `../docs/api.md`.
