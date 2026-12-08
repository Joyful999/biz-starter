import { Router } from 'express'
import { authenticate, loadBusiness } from '../../middleware/auth.js'; import { validate } from '../../middleware/validate.js'; import { asyncHandler } from '../../utils/ApiError.js'
import * as v from './quotations.validators.js'; import * as s from './quotations.service.js'
const ok = (res, data, status = 200) => res.status(status).json({ success: true, data })
const r = Router(); r.use(authenticate, loadBusiness)
r.get('/', validate(v.listQuery, 'query'), asyncHandler(async (req, res) => ok(res, await s.list(req.business, req.query))))
r.post('/', validate(v.createQuotationSchema), asyncHandler(async (req, res) => ok(res, { quotation: await s.create(req.user, req.business, req.body) }, 201)))
r.get('/:id', asyncHandler(async (req, res) => ok(res, { quotation: await s.getOne(req.business, req.params.id) })))
r.put('/:id', validate(v.updateQuotationSchema), asyncHandler(async (req, res) => ok(res, { quotation: await s.update(req.user, req.business, req.params.id, req.body) })))
r.post('/:id/status', validate(v.statusSchema), asyncHandler(async (req, res) => ok(res, { quotation: await s.setStatus(req.user, req.business, req.params.id, req.body.status) })))
r.post('/:id/convert', asyncHandler(async (req, res) => ok(res, { invoice: await s.convert(req.user, req.business, req.params.id) }, 201)))
export default r
