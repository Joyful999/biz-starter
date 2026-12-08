import { Router } from 'express'
import { prisma } from '../../config/prisma.js'; import { asyncHandler } from '../../utils/ApiError.js'
const r = Router()
r.get('/tools', asyncHandler(async (_q, res) => res.json({ success: true, data: { unpublished: (await prisma.publicTool.findMany({ where: { isPublished: false }, select: { slug: true } })).map(t => t.slug) } })))
export default r
