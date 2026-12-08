import { Router } from 'express'
import { authenticate, loadBusiness } from '../../middleware/auth.js'; import { validate } from '../../middleware/validate.js'; import { asyncHandler } from '../../utils/ApiError.js'
import * as v from './expenses.validators.js'; import * as s from './expenses.service.js'
const ok = (res, data, status = 200) => res.status(status).json({ success: true, data })
export const expenseRoutes = Router(); expenseRoutes.use(authenticate, loadBusiness)
expenseRoutes.get('/', validate(v.listQuery, 'query'), asyncHandler(async (req, res) => ok(res, await s.list(req.business, req.query))))
expenseRoutes.post('/', validate(v.createExpenseSchema), asyncHandler(async (req, res) => ok(res, { expense: await s.create(req.user, req.business, req.body) }, 201)))
expenseRoutes.get('/:id', asyncHandler(async (req, res) => ok(res, { expense: await s.get(req.business, req.params.id) })))
expenseRoutes.patch('/:id', validate(v.updateExpenseSchema), asyncHandler(async (req, res) => ok(res, { expense: await s.update(req.user, req.business, req.params.id, req.body) })))
expenseRoutes.delete('/:id', validate(v.reverseSchema), asyncHandler(async (req, res) => ok(res, { expense: await s.reverse(req.user, req.business, req.params.id, req.body.reason) })))
export const categoryRoutes = Router(); categoryRoutes.use(authenticate, loadBusiness)
categoryRoutes.get('/', asyncHandler(async (req, res) => ok(res, { categories: await s.listCategories(req.business) })))
categoryRoutes.post('/', validate(v.categorySchema), asyncHandler(async (req, res) => ok(res, { category: await s.createCategory(req.user, req.business, req.body.name) }, 201)))
