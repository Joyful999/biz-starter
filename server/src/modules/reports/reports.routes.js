import { Router } from 'express'; import { z } from 'zod'
import { authenticate, loadBusiness } from '../../middleware/auth.js'; import { validate } from '../../middleware/validate.js'; import { asyncHandler } from '../../utils/ApiError.js'
import { dashboard } from './reports.service.js'
import { runReport, REPORT_TYPES, NO_RANGE } from './reports.builders.js'
import { resolveRange } from '../../utils/dateRange.js'
import { toCsv } from '../../utils/csv.js'
import { ApiError } from '../../utils/ApiError.js'
import { audit } from '../../utils/audit.js'
const r = Router(); r.use(authenticate, loadBusiness)
const q = z.object({ range: z.enum(['today', 'week', 'month', 'year', 'custom']).default('month'), from: z.string().optional(), to: z.string().optional() })
r.get('/dashboard', validate(q, 'query'), asyncHandler(async (req, res) => res.json({ success: true, data: await dashboard(req.business, req.query) })))
const typeP = z.object({ type: z.enum(REPORT_TYPES) }), exportQ = q.extend({ type: z.enum(REPORT_TYPES), format: z.literal('csv').default('csv') })
async function build(req, type) {
  let range = null
  if (!NO_RANGE.includes(type)) { try { range = resolveRange(req.query, req.business.timezone) } catch (e) { throw new ApiError(422, e.message) } }
  return runReport(type, req.business, range)
}
r.get('/export', validate(exportQ, 'query'), asyncHandler(async (req, res) => {
  const rep = await build(req, req.query.type)
  await audit({ userId: req.user.id, businessId: req.business.id, action: 'report.export', entity: 'Report', metadata: { type: req.query.type, range: req.query.range } })
  res.setHeader('Content-Type', 'text/csv; charset=utf-8'); res.setHeader('Content-Disposition', `attachment; filename="bizstarter-${req.query.type}-${new Date().toISOString().slice(0, 10)}.csv"`)
  res.send(toCsv(rep, req.business.timezone))
}))
r.get('/:type', validate(typeP, 'params'), validate(q, 'query'), asyncHandler(async (req, res) => res.json({ success: true, data: await build(req, req.params.type) })))
export default r
