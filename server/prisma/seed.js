// Seeds the Free plan and (optionally) a super admin from ADMIN_EMAIL / ADMIN_PASSWORD. Run: npm run seed
import 'dotenv/config'; import bcrypt from 'bcryptjs'; import { PrismaClient } from '@prisma/client'
const prisma = new PrismaClient()
await prisma.plan.upsert({ where: { code: 'free' }, update: {}, create: { code: 'free', name: 'Free', description: 'All features, free at launch.' } })
const { ADMIN_EMAIL: email, ADMIN_PASSWORD: pw } = process.env
if (email && pw && pw.length >= 12) {
  await prisma.user.upsert({ where: { email: email.toLowerCase() }, update: { role: 'SUPER_ADMIN' }, create: { email: email.toLowerCase(), name: 'Super Admin', passwordHash: await bcrypt.hash(pw, 12), role: 'SUPER_ADMIN' } })
  console.log('Super admin ensured:', email)
} else console.log('ADMIN_EMAIL/ADMIN_PASSWORD (12+ chars) not set: skipped admin creation')
await prisma.$disconnect()
