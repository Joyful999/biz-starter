import { Router } from 'express'
import multer from 'multer'
import rateLimit from 'express-rate-limit'
import { authenticate, loadBusiness } from '../../middleware/auth.js'; import { validate } from '../../middleware/validate.js'
import { ApiError, asyncHandler } from '../../utils/ApiError.js'; import { uploadBusinessLogo } from '../../utils/cloudinary.js'; import * as v from './business.validators.js'; import * as svc from './business.service.js'
const r = Router(); r.use(authenticate)
const ok = (res, business, status = 200) => res.status(status).json({ success: true, data: { business } })
const logoUpload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024, files: 1 },
  fileFilter: (_req, file, done) => done(null, ['image/jpeg', 'image/png', 'image/webp'].includes(file.mimetype)),
}).single('logo')
const parseLogoUpload = (req, res, next) => logoUpload(req, res, error => {
  if (error instanceof multer.MulterError) {
    return next(new ApiError(error.code === 'LIMIT_FILE_SIZE' ? 413 : 400, error.code === 'LIMIT_FILE_SIZE' ? 'Logo images must be 5 MB or smaller.' : 'Upload one logo image at a time.'))
  }
  if (error) return next(error)
  if (!req.file) return next(new ApiError(400, 'Choose a PNG, JPEG, or WebP logo image.'))
  next()
})
r.post('/logo', rateLimit({ windowMs: 60 * 60 * 1000, limit: 10, standardHeaders: true, legacyHeaders: false }), parseLogoUpload, asyncHandler(async (req, res) => {
  const logoUrl = await uploadBusinessLogo(req.file.buffer, req.user.id)
  res.status(201).json({ success: true, data: { logoUrl } })
}))
r.post('/', validate(v.createBusinessSchema), asyncHandler(async (req, res) => ok(res, await svc.createForUser(req.user, req.body), 201)))
r.get('/current', loadBusiness, (req, res) => ok(res, req.business))
r.patch('/current', loadBusiness, validate(v.updateBusinessSchema), asyncHandler(async (req, res) => ok(res, await svc.updateCurrent(req.user, req.business, req.body))))
r.patch('/current/settings', loadBusiness, validate(v.settingsSchema), asyncHandler(async (req, res) => ok(res, await svc.updateCurrent(req.user, req.business, req.body))))
export default r
