#!/usr/bin/env bash
set -e
cd "$(dirname "$0")"
echo "Start MySQL in XAMPP first, then press Enter."; read -r _
[ -f server/.env ] || cp server/.env.example server/.env
[ -f client/.env ] || cp client/.env.example client/.env
(cd server && npm install && npx prisma migrate dev --name init && npm run seed)
(cd client && npm install)
(cd server && npm run doctor)
echo "Done. Run ./start.sh, then: cd server && npm run smoke"
