import { z } from 'zod'
const money = z.coerce.number().min(0).max(1e10), opt = n => z.string().trim().max(n).optional().transform(v => v === '' ? null : v)
export const itemSchema = z.object({ productId: z.string().max(40).optional(), description: z.string().trim().min(1).max(200), quantity: z.coerce.number().positive().max(1e6), unitPrice: money })
export const docBase = { customerId: z.string().max(40).optional().or(z.literal('').transform(() => undefined)), issueDate: z.coerce.date().optional(), items: z.array(itemSchema).min(1).max(100),
  discountType: z.enum(['fixed', 'percent']).default('fixed'), discountValue: money.default(0), taxName: opt(30), taxRate: z.coerce.number().min(0).max(100).default(0) }
const dated = (s, key) => s.refine(v => !v.issueDate || !v[key] || v[key] >= v.issueDate, { path: [key], message: 'Must not be before the issue date' })
const inv = { ...docBase, dueDate: z.coerce.date().optional(), notes: opt(2000) }
export const createInvoiceSchema = dated(z.object({ ...inv, issue: z.boolean().default(false) }), 'dueDate')
export const updateInvoiceSchema = dated(z.object(inv), 'dueDate')
export const paymentSchema = z.object({ amount: z.coerce.number().positive().max(1e10), method: z.enum(['CASH', 'BANK_TRANSFER', 'CARD', 'OTHER']), reference: z.string().trim().max(100).optional(), paidAt: z.coerce.date().optional() })
const date = z.string().regex(/^\d{4}-\d{2}-\d{2}$/)
export const listQuery = z.object({ q: z.string().trim().max(60).optional(), status: z.enum(['DRAFT', 'ISSUED', 'PARTIALLY_PAID', 'PAID', 'OVERDUE', 'CANCELLED']).optional(), from: date.optional(), to: date.optional(),
  page: z.coerce.number().int().min(1).default(1), pageSize: z.coerce.number().int().min(1).max(100).default(20) })
