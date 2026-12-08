# BizStarter: how to start everything

```
bizstarter/
├── server/   <- BACKEND  (Node + Express + Prisma + MySQL)   runs on http://localhost:4000
├── client/   <- FRONTEND (React + Vite + Tailwind)            runs on http://localhost:5173
├── docs/     guides (xampp-setup.md has troubleshooting)
├── setup.bat / start.bat     Windows one-click helpers (optional)
```
You need **two terminals**: one for the backend, one for the frontend. Open the site at **http://localhost:5173**.

## Before you start (once)
1. Install **Node.js 20 or newer** (check with `node -v`).
2. Open the **XAMPP Control Panel** and click **Start** next to **MySQL**. (Apache is not needed.)

## A. First time only: set up the backend and its data
Terminal 1:
```bash
cd server
npm install                          # installs packages
npx prisma migrate dev --name init   # creates the "bizstarter" database and all tables
npm run seed                         # seeds the data (see below)
```
(`npm run setup:db` does the last two commands together.)

**What the seed creates** (safe to run again, it never duplicates):
- the **Free** subscription plan, and
- the **super admin** account from `server/.env`: `admin@bizstarter.local` / `Admin-Dev-2026!`

Nothing else needs seeding. Each business's expense categories and document numbering are created automatically when a user finishes onboarding. Change the admin password in `server/.env` *before* running the seed if you want a different one.

## B. Start the backend (every time)
Terminal 1:
```bash
cd server
npm run dev          # restarts automatically when you edit code   (npm start also works, without auto-restart)
```
You should see `BizStarter API listening on :4000`. Test: open http://localhost:4000/api/v1/health

## C. Start the frontend (every time)
Terminal 2:
```bash
cd client
npm install          # first time only
npm run dev          # (npm start also works)
```
Open **http://localhost:5173**. Leave both terminals open. Stop either with `Ctrl + C`.

## D. Check that everything works
With both running, in a third terminal:
```bash
cd server
npm run doctor       # checks Node, .env, MySQL connection, tables
npm run smoke        # end-to-end test through the frontend -> backend -> database
```

## Using the app
- Public site and free tools: no login needed.
- Business app: **Get Started** -> register -> finish the 3-step setup -> dashboard at `/app`.
- Admin area: log in with the admin account above; you are taken to `/admin/dashboard`.

## Quick reference
| I want to... | Run in | Command |
|---|---|---|
| start the backend | `server/` | `npm run dev` |
| start the frontend | `client/` | `npm run dev` |
| (re)create tables after a schema change | `server/` | `npx prisma migrate dev` |
| re-run the seed | `server/` | `npm run seed` |
| look at the data | `server/` | `npm run db:studio` (or phpMyAdmin) |
| run unit tests | either | `npm test` |

Something not working? `npm run doctor` in `server/`, then see `docs/xampp-setup.md`.
