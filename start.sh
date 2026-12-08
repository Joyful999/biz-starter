#!/usr/bin/env bash
cd "$(dirname "$0")"
(cd server && npm run dev) & (cd client && npm run dev) & wait
