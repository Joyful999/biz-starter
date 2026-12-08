import { Router } from 'express'
import { authenticate, loadBusiness } from '../../middleware/auth.js'; import { validate } from '../../middleware/validate.js'; import { asyncHandler } from '../../utils/ApiError.js'
import * as v from './products.validators.js'; import * as s from './products.service.js'
const ok = (res, data, status = 200) => res.status(status).json({ success: true, data })
export const productRoutes = Router(); productRoutes.use(authenticate, loadBusiness)
productRoutes.get('/', validate(v.listQuery, 'query'), asyncHandler(async (req, res) => ok(res, await s.list(req.business, req.query))))
productRoutes.get('/summary', asyncHandler(async (req, res) => ok(res, await s.summary(req.business))))   // before /:id
productRoutes.post('/', validate(v.createProductSchema), asyncHandler(async (req, res) => ok(res, { product: await s.create(req.user, req.business, req.body) }, 201)))
productRoutes.get('/:id', asyncHandler(async (req, res) => ok(res, { product: await s.get(req.business, req.params.id) })))
productRoutes.patch('/:id', validate(v.updateProductSchema), asyncHandler(async (req, res) => ok(res, { product: await s.update(req.user, req.business, req.params.id, req.body) })))
productRoutes.delete('/:id', asyncHandler(async (req, res) => { await s.remove(req.user, req.business, req.params.id); ok(res, { deleted: true }) }))
productRoutes.post('/:id/adjust-stock', validate(v.adjustSchema), asyncHandler(async (req, res) => ok(res, { product: await s.adjust(req.user, req.business, req.params.id, req.body) })))
export const movementRoutes = Router(); movementRoutes.use(authenticate, loadBusiness)
movementRoutes.get('/', validate(v.movementQuery, 'query'), asyncHandler(async (req, res) => ok(res, await s.movements(req.business, req.query))))
