// Applies migrations to the TEST database (from .env.test). Create the empty database `bizstarter_test` in phpMyAdmin first.
import dotenv from 'dotenv'; import { spawnSync } from 'node:child_process'
dotenv.config({ path: '.env.test', override: true })
if (!/test/i.test(process.env.DATABASE_URL || '')) { console.error('DATABASE_URL in .env.test must point to a database whose name contains "test".'); process.exit(1) }
process.exit(spawnSync('npx prisma migrate deploy', { stdio: 'inherit', shell: true, env: process.env }).status ?? 1)
