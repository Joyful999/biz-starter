import express from 'express'; import helmet from 'helmet'; import cors from 'cors'; import cookieParser from 'cookie-parser'; import rateLimit from 'express-rate-limit'
import { ZodError } from 'zod'
import contactRoutes from './modules/contact/contact.routes.js'
import analyticsRoutes from './modules/analytics/analytics.routes.js'
import authRoutes from './modules/auth/auth.routes.js'
import businessRoutes from './modules/businesses/business.routes.js'
import salesRoutes from './modules/sales/sales.routes.js'
import { expenseRoutes, categoryRoutes } from './modules/expenses/expenses.routes.js'
import reportRoutes from './modules/reports/reports.routes.js'
import { productRoutes, movementRoutes } from './modules/products/products.routes.js'
import customerRoutes from './modules/customers/customers.routes.js'
import notificationRoutes from './modules/notifications/notifications.routes.js'
import invoiceRoutes from './modules/invoices/invoices.routes.js'
import quotationRoutes from './modules/quotations/quotations.routes.js'
import adminRoutes from './modules/admin/admin.routes.js'
import publicRoutes from './modules/public/public.routes.js'
const app = express()
app.set('trust proxy', 1)   // behind Railway's proxy: correct client IPs for rate limiting
app.use(helmet()); app.use(cors({ origin: process.env.CLIENT_URL, credentials: true }))
app.use(express.json({ limit: '1mb' })); app.use(cookieParser())
app.use('/api', rateLimit({ windowMs: 15 * 60 * 1000, limit: 300, standardHeaders: true, legacyHeaders: false }))
app.use('/api/v1/contact', contactRoutes); app.use('/api/v1/analytics', analyticsRoutes)
app.use('/api/v1/sales', salesRoutes); app.use('/api/v1/expenses', expenseRoutes); app.use('/api/v1/expense-categories', categoryRoutes); app.use('/api/v1/reports', reportRoutes)
app.use('/api/v1/products', productRoutes); app.use('/api/v1/stock-movements', movementRoutes); app.use('/api/v1/customers', customerRoutes); app.use('/api/v1/notifications', notificationRoutes)
app.use('/api/v1/invoices', invoiceRoutes); app.use('/api/v1/quotations', quotationRoutes)
app.use('/api/v1/admin', adminRoutes); app.use('/api/v1/public', publicRoutes)
app.use('/api/v1/auth', authRoutes); app.use('/api/v1/businesses', businessRoutes)
app.get('/api/v1/health', (_req, res) => res.json({ success: true, data: { status: 'ok', service: 'bizstarter-api' } }))
app.use((_req, res) => res.status(404).json({ success: false, error: { message: 'Not found' } }))
app.use((err, _req, res, _next) => {
  if (err.status) return res.status(err.status).json({ success: false, error: { message: err.message, code: err.code } })
  if (err instanceof ZodError) return res.status(422).json({ success: false, error: { message: 'Validation failed' } })
  console.error(err); res.status(500).json({ success: false, error: { message: 'Internal server error' } })   // never leak internals
})
export default app
