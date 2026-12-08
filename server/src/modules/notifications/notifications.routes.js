import { Router } from 'express'
import { prisma } from '../../config/prisma.js'
import { authenticate } from '../../middleware/auth.js'; import { asyncHandler } from '../../utils/ApiError.js'
const r = Router(); r.use(authenticate)
const mine = req => ({ userId: req.user.id })
r.get('/', asyncHandler(async (req, res) => { const [notifications, unread] = await Promise.all([prisma.notification.findMany({ where: mine(req), orderBy: { createdAt: 'desc' }, take: 20 }), prisma.notification.count({ where: { ...mine(req), readAt: null } })]); res.json({ success: true, data: { notifications, unread } }) }))
r.post('/read-all', asyncHandler(async (req, res) => { await prisma.notification.updateMany({ where: { ...mine(req), readAt: null }, data: { readAt: new Date() } }); res.json({ success: true }) }))
r.post('/:id/read', asyncHandler(async (req, res) => { await prisma.notification.updateMany({ where: { id: req.params.id, ...mine(req), readAt: null }, data: { readAt: new Date() } }); res.json({ success: true }) }))
export default r
