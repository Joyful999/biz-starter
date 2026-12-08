import { Router } from 'express'; import rateLimit from 'express-rate-limit'
import * as c from './auth.controller.js'; import * as v from './auth.validators.js'
import { requireAjax } from '../../middleware/requireAjax.js'
import { validate } from '../../middleware/validate.js'; import { authenticate } from '../../middleware/auth.js'
const r = Router()
r.use(requireAjax)
const strict = rateLimit({ windowMs: 15 * 60 * 1000, limit: 20, standardHeaders: true, legacyHeaders: false })
r.post('/register', strict, validate(v.registerSchema), c.register)
r.post('/login', strict, validate(v.loginSchema), c.login)
r.post('/refresh', c.refresh)
r.post('/logout', c.logout)
r.get('/me', authenticate, c.me)
r.post('/forgot-password', strict, validate(v.forgotSchema), c.forgotPassword)
r.post('/reset-password', strict, validate(v.resetSchema), c.resetPassword)
export default r
