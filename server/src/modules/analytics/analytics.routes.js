import { Router } from 'express'; import { z } from 'zod'; import rateLimit from 'express-rate-limit'; import { prisma } from '../../config/prisma.js'
import { optionalAuthenticate } from '../../middleware/auth.js'
import { audit } from '../../utils/audit.js'
const router = Router()
import { TOOL_SLUGS as TOOLS } from '../../config/tools.js'
const schema = z.object({ tool: z.enum(TOOLS), event: z.enum(['view', 'download']) })
router.post('/tool-event', rateLimit({ windowMs: 60 * 1000, limit: 60 }), optionalAuthenticate, async (req, res) => {
  const p = schema.safeParse(req.body); if (!p.success) return res.status(422).json({ success: false, error: { message: 'Invalid event' } })
  try { await prisma.toolEvent.create({ data: p.data }) } catch (e) { console.error('analytics write failed', e.code) }
  if (req.user) await audit({
    userId: req.user.id,
    action: p.data.tool === 'receipt-generator' && p.data.event === 'download' ? 'receipt.generate' : `tool.${p.data.event}`,
    entity: 'Tool', entityId: p.data.tool, metadata: { event: p.data.event },
  })
  res.status(202).json({ success: true })
})
export default router
