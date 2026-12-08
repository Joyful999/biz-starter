import { Router } from 'express'
import { authenticate, loadBusiness } from '../../middleware/auth.js'; import { validate } from '../../middleware/validate.js'; import { asyncHandler } from '../../utils/ApiError.js'
import * as v from './sales.validators.js'; import * as s from './sales.service.js'
const r = Router(); r.use(authenticate, loadBusiness)
r.get('/', validate(v.listQuery, 'query'), asyncHandler(async (req, res) => res.json({ success: true, data: await s.listSales(req.business, req.query) })))
r.post('/', validate(v.createSaleSchema), asyncHandler(async (req, res) => res.status(201).json({ success: true, data: { sale: await s.createSale(req.user, req.business, req.body) } })))
r.get('/:id', asyncHandler(async (req, res) => res.json({ success: true, data: { sale: await s.getSale(req.business, req.params.id) } })))
r.post('/:id/payments', validate(v.paymentSchema), asyncHandler(async (req, res) => res.status(201).json({ success: true, data: { sale: await s.addPayment(req.user, req.business, req.params.id, req.body) } })))
r.post('/:id/cancel', validate(v.cancelSchema), asyncHandler(async (req, res) => res.json({ success: true, data: { sale: await s.cancelSale(req.user, req.business, req.params.id, req.body.reason) } })))
export default r
