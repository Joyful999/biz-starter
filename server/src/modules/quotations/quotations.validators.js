import { z } from 'zod'
import { docBase } from '../invoices/invoices.validators.js'
const opt = n => z.string().trim().max(n).optional().transform(v => v === '' ? null : v)
const { items, ...rest } = docBase
const q = { ...rest, items: items.element ? z.array(items.element.omit({ productId: true })).min(1).max(100) : items, validUntil: z.coerce.date().optional(), terms: opt(2000) }
const dated = s => s.refine(v => !v.issueDate || !v.validUntil || v.validUntil >= v.issueDate, { path: ['validUntil'], message: 'Must not be before the issue date' })
export const createQuotationSchema = dated(z.object(q)); export const updateQuotationSchema = createQuotationSchema
export const statusSchema = z.object({ status: z.enum(['SENT', 'ACCEPTED', 'REJECTED']) })
const date = z.string().regex(/^\d{4}-\d{2}-\d{2}$/)
export const listQuery = z.object({ q: z.string().trim().max(60).optional(), status: z.enum(['DRAFT', 'SENT', 'ACCEPTED', 'REJECTED', 'EXPIRED']).optional(), from: date.optional(), to: date.optional(),
  page: z.coerce.number().int().min(1).default(1), pageSize: z.coerce.number().int().min(1).max(100).default(20) })
