import { Router } from 'express'
import { authenticate, loadBusiness } from '../../middleware/auth.js'; import { validate } from '../../middleware/validate.js'; import { asyncHandler } from '../../utils/ApiError.js'
import * as v from './invoices.validators.js'; import * as s from './invoices.service.js'
const ok = (res, data, status = 200) => res.status(status).json({ success: true, data })
const r = Router(); r.use(authenticate, loadBusiness)
r.get('/', validate(v.listQuery, 'query'), asyncHandler(async (req, res) => ok(res, await s.list(req.business, req.query))))
r.post('/', validate(v.createInvoiceSchema), asyncHandler(async (req, res) => ok(res, { invoice: await s.create(req.user, req.business, req.body) }, 201)))
r.get('/:id', asyncHandler(async (req, res) => ok(res, { invoice: await s.getOne(req.business, req.params.id) })))
r.put('/:id', validate(v.updateInvoiceSchema), asyncHandler(async (req, res) => ok(res, { invoice: await s.update(req.user, req.business, req.params.id, req.body) })))
r.delete('/:id', asyncHandler(async (req, res) => { await s.removeDraft(req.user, req.business, req.params.id); ok(res, { deleted: true }) }))
r.post('/:id/issue', asyncHandler(async (req, res) => ok(res, { invoice: await s.issue(req.user, req.business, req.params.id) })))
r.post('/:id/cancel', asyncHandler(async (req, res) => ok(res, { invoice: await s.cancel(req.user, req.business, req.params.id) })))
r.post('/:id/payments', validate(v.paymentSchema), asyncHandler(async (req, res) => ok(res, { invoice: await s.addPayment(req.user, req.business, req.params.id, req.body) }, 201)))
export default r
