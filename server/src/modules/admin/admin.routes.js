import { Router } from 'express'
import { authenticate, requireRole } from '../../middleware/auth.js'; import { validate } from '../../middleware/validate.js'; import { asyncHandler } from '../../utils/ApiError.js'
import * as v from './admin.validators.js'; import * as s from './admin.service.js'
const ok = (res, data, status = 200) => res.status(status).json({ success: true, data })
const r = Router()
r.use(authenticate, requireRole('SUPER_ADMIN'))   // every admin endpoint: valid token + SUPER_ADMIN role, re-checked against the database
r.get('/dashboard', asyncHandler(async (_q, res) => ok(res, await s.dashboard())))
r.get('/users', validate(v.usersQuery, 'query'), asyncHandler(async (req, res) => ok(res, await s.listUsers(req.query))))
r.get('/users/:id/activity', asyncHandler(async (req, res) => ok(res, await s.userActivity(req.params.id))))
r.post('/messages', validate(v.messageSchema), asyncHandler(async (req, res) => ok(res, await s.sendAdminMessage(req.user, req.body))))
r.patch('/users/:id/status', validate(v.statusSchema), asyncHandler(async (req, res) => ok(res, await s.setUserStatus(req.user, req.params.id, req.body.status))))
r.get('/businesses', validate(v.businessesQuery, 'query'), asyncHandler(async (req, res) => ok(res, await s.listBusinesses(req.query))))
r.get('/tools', asyncHandler(async (_q, res) => ok(res, await s.listTools())))
r.patch('/tools/:slug', validate(v.toolSchema), asyncHandler(async (req, res) => ok(res, { tool: await s.setTool(req.user, req.params.slug, req.body.isPublished) })))
r.get('/subscriptions', asyncHandler(async (_q, res) => ok(res, await s.listPlans())))
r.post('/subscriptions/plans', validate(v.createPlanSchema), asyncHandler(async (req, res) => ok(res, { plan: await s.createPlan(req.user, req.body) }, 201)))
r.patch('/subscriptions/plans/:id', validate(v.updatePlanSchema), asyncHandler(async (req, res) => ok(res, { plan: await s.updatePlan(req.user, req.params.id, req.body) })))
r.get('/activity', validate(v.activityQuery, 'query'), asyncHandler(async (req, res) => ok(res, await s.activity(req.query))))
r.get('/tool-activity', validate(v.toolActivityQuery, 'query'), asyncHandler(async (req, res) => ok(res, await s.toolActivity(req.query))))
r.get('/settings', (_q, res) => ok(res, s.settings()))
export default r
