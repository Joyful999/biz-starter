import jwt from 'jsonwebtoken'
import { prisma } from '../config/prisma.js'
import { ApiError, asyncHandler } from '../utils/ApiError.js'

export const authenticate = asyncHandler(async (req, _res, next) => {
  const h = req.headers.authorization || ''
  if (!h.startsWith('Bearer ')) throw new ApiError(401, 'Authentication required')
  let p; try { p = jwt.verify(h.slice(7), process.env.JWT_ACCESS_SECRET) } catch { throw new ApiError(401, 'Invalid or expired token', 'TOKEN_EXPIRED') }
  const user = await prisma.user.findUnique({ where: { id: p.sub } })   // role/status re-checked from DB on every request
  if (!user || user.deletedAt) throw new ApiError(401, 'Authentication required')
  if (user.status !== 'ACTIVE') throw new ApiError(403, 'This account is suspended', 'SUSPENDED')
  const activeCutoff = new Date(Date.now() - 5 * 60 * 1000)
  if (!user.lastActiveAt || user.lastActiveAt < activeCutoff) {
    await prisma.user.updateMany({ where: { id: user.id, OR: [{ lastActiveAt: null }, { lastActiveAt: { lt: activeCutoff } }] }, data: { lastActiveAt: new Date() } })
  }
  req.user = user; next()
})
export const optionalAuthenticate = (req, res, next) => req.headers.authorization ? authenticate(req, res, next) : next()
export const requireRole = (...roles) => (req, _res, next) => roles.includes(req.user?.role) ? next() : next(new ApiError(403, 'Forbidden'))
// Business scope comes ONLY from the authenticated user's membership, never from request params/body.
export const loadBusiness = asyncHandler(async (req, _res, next) => {
  const m = await prisma.businessMember.findFirst({ where: { userId: req.user.id, business: { deletedAt: null } }, include: { business: true } })
  if (!m) throw new ApiError(403, 'Complete business setup first', 'NO_BUSINESS')
  req.business = m.business; req.memberRole = m.role; next()
})
