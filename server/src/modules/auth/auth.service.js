import bcrypt from 'bcryptjs'; import jwt from 'jsonwebtoken'; import crypto from 'node:crypto'
import { prisma } from '../../config/prisma.js'
import { randomToken, hashToken } from '../../utils/tokens.js'
import { ApiError } from '../../utils/ApiError.js'
import { sendMail, mailConfigured } from '../../utils/mailer.js'
import { audit } from '../../utils/audit.js'

export const REFRESH_DAYS = 7
const RESET_MINUTES = 30
const DUMMY_HASH = bcrypt.hashSync('timing-equalizer', 12)
const signAccess = u => jwt.sign({ sub: u.id, role: u.role }, process.env.JWT_ACCESS_SECRET, { expiresIn: '15m' })
export const publicUser = u => ({ id: u.id, email: u.email, name: u.name, role: u.role })

async function createRefresh(db, userId, familyId = crypto.randomUUID()) {
  const raw = randomToken()
  await db.refreshToken.create({ data: { userId, familyId, tokenHash: hashToken(raw), expiresAt: new Date(Date.now() + REFRESH_DAYS * 864e5) } })
  return raw
}
const session = async (user) => ({ user: publicUser(user), accessToken: signAccess(user), refreshToken: await createRefresh(prisma, user.id) })

export async function register({ name, email, password }) {
  if (await prisma.user.findUnique({ where: { email } })) throw new ApiError(409, 'An account with this email already exists')
  const user = await prisma.user.create({ data: { name, email, passwordHash: await bcrypt.hash(password, 12), lastActiveAt: new Date() } })
  await audit({ userId: user.id, action: 'auth.register', entity: 'User', entityId: user.id })
  try {
    const sent = await sendMail({
      to: user.email,
      subject: 'Welcome to BizStarter',
      text: `Hi ${user.name},

Welcome to BizStarter

We're excited to have you on board!

You've taken an important step towards managing your business more efficiently. BizStarter is designed to make running your business simpler by bringing essential tools and business management features together in one place.

With BizStarter, you can:

- Track your sales and expenses.
- Manage your inventory and customers.
- Create professional invoices, receipts and quotations.
- Monitor your business performance.
- Use practical calculators to make smarter financial decisions.

Whether you're just starting out or growing an existing business, we're here to help you stay organized and move forward with confidence.

Ready to get started?

Log in to your BizStarter account and explore your dashboard.

Thank you for choosing BizStarter. We're glad to be part of your business journey!

Here's to building smarter and growing stronger.

The BizStarter Team

Simple tools. Smarter business.`,
    })
    if (!sent && process.env.NODE_ENV === 'production') console.error('Welcome email not sent because SMTP is not configured')
  } catch (e) { console.error('welcome email failed', e.message) }
  return session(user)
}
export async function login({ email, password }) {
  const user = await prisma.user.findUnique({ where: { email } })
  const ok = await bcrypt.compare(password, user?.passwordHash || DUMMY_HASH)   // constant-ish time whether or not the user exists
  if (!user || user.deletedAt || !ok) throw new ApiError(401, 'Incorrect email or password')
  if (user.status !== 'ACTIVE') throw new ApiError(403, 'This account is suspended', 'SUSPENDED')
  const now = new Date()
  await prisma.user.update({ where: { id: user.id }, data: { lastLoginAt: now, lastActiveAt: now } })
  await audit({ userId: user.id, action: 'auth.login', entity: 'User', entityId: user.id })
  return session(user)
}
// Refresh-token rotation with reuse detection: replaying a used token revokes the whole token family.
export async function refresh(raw) {
  if (!raw) throw new ApiError(401, 'No session')
  const rec = await prisma.refreshToken.findUnique({ where: { tokenHash: hashToken(raw) } })
  if (!rec) throw new ApiError(401, 'Invalid session')
  if (rec.revokedAt) { await prisma.refreshToken.updateMany({ where: { familyId: rec.familyId, revokedAt: null }, data: { revokedAt: new Date() } }); throw new ApiError(401, 'Session expired') }
  if (rec.expiresAt < new Date()) throw new ApiError(401, 'Session expired')
  const user = await prisma.user.findUnique({ where: { id: rec.userId } })
  if (!user || user.deletedAt || user.status !== 'ACTIVE') throw new ApiError(401, 'Session expired')
  const next = await prisma.$transaction(async tx => {
    const r = await tx.refreshToken.updateMany({ where: { id: rec.id, revokedAt: null }, data: { revokedAt: new Date() } })
    if (r.count !== 1) throw new ApiError(401, 'Session expired')      // lost a race: treat as reuse
    return createRefresh(tx, user.id, rec.familyId)
  })
  return { user: publicUser(user), accessToken: signAccess(user), refreshToken: next }
}
export async function logout(raw) {
  if (raw) await prisma.refreshToken.updateMany({ where: { tokenHash: hashToken(raw), revokedAt: null }, data: { revokedAt: new Date() } })
}
export async function me(userId) {
  const m = await prisma.businessMember.findFirst({ where: { userId, business: { deletedAt: null } }, include: { business: true } })
  return m?.business ?? null
}
// Always resolves the same way so the endpoint cannot be used to discover which emails are registered.
export async function forgotPassword(email) {
  const user = await prisma.user.findUnique({ where: { email } })
  if (!user || user.deletedAt || user.status !== 'ACTIVE') return
  const raw = randomToken()
  await prisma.passwordResetToken.create({ data: { userId: user.id, tokenHash: hashToken(raw), expiresAt: new Date(Date.now() + RESET_MINUTES * 60e3) } })
  const link = `${process.env.CLIENT_URL.replace(/\/$/, '')}/reset-password?token=${raw}`
  try {
    const sent = await sendMail({ to: user.email, subject: 'Reset your BizStarter password', text: `Use this link within ${RESET_MINUTES} minutes:\n${link}\n\nIf you did not request this, ignore this email.` })
    if (!sent && process.env.NODE_ENV !== 'production') console.info(`[dev] SMTP not configured. Reset link: ${link}`)
    if (!sent && process.env.NODE_ENV === 'production') console.error('Password reset requested but SMTP is not configured')
  } catch (e) { console.error('reset email failed', e.message) }
  await audit({ userId: user.id, action: 'auth.forgot_password', entity: 'User', entityId: user.id })
}
export async function resetPassword({ token, password }) {
  const rec = await prisma.passwordResetToken.findUnique({ where: { tokenHash: hashToken(token) } })
  if (!rec || rec.usedAt || rec.expiresAt < new Date()) throw new ApiError(400, 'This reset link is invalid or has expired')
  const passwordHash = await bcrypt.hash(password, 12)
  await prisma.$transaction([
    prisma.user.update({ where: { id: rec.userId }, data: { passwordHash } }),
    prisma.passwordResetToken.update({ where: { id: rec.id }, data: { usedAt: new Date() } }),
    prisma.refreshToken.updateMany({ where: { userId: rec.userId, revokedAt: null }, data: { revokedAt: new Date() } }),
  ])
  await audit({ userId: rec.userId, action: 'auth.reset_password', entity: 'User', entityId: rec.userId })
}
export { mailConfigured }
