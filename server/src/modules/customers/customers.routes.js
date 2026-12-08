import { Router } from 'express'
import { authenticate, loadBusiness } from '../../middleware/auth.js'; import { validate } from '../../middleware/validate.js'; import { asyncHandler } from '../../utils/ApiError.js'
import * as v from './customers.validators.js'; import * as s from './customers.service.js'
const ok = (res, data, status = 200) => res.status(status).json({ success: true, data })
const r = Router(); r.use(authenticate, loadBusiness)
r.get('/', validate(v.listQuery, 'query'), asyncHandler(async (req, res) => ok(res, await s.list(req.business, req.query))))
r.post('/', validate(v.createCustomerSchema), asyncHandler(async (req, res) => ok(res, { customer: await s.create(req.user, req.business, req.body) }, 201)))
r.get('/:id', asyncHandler(async (req, res) => ok(res, await s.profile(req.business, req.params.id))))
r.patch('/:id', validate(v.updateCustomerSchema), asyncHandler(async (req, res) => ok(res, { customer: await s.update(req.user, req.business, req.params.id, req.body) })))
r.delete('/:id', asyncHandler(async (req, res) => { await s.remove(req.user, req.business, req.params.id); ok(res, { deleted: true }) }))
export default r
