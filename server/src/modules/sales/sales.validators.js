import { z } from 'zod'
const money = z.coerce.number().min(0).max(1e10)
const METHODS = ['CASH', 'BANK_TRANSFER', 'CARD', 'OTHER']
const item = z.object({ productId: z.string().max(40).optional(), description: z.string().trim().min(1).max(200), quantity: z.coerce.number().positive().max(1e6), unitPrice: money, discountAmount: money.default(0) })
export const createSaleSchema = z.object({
  customerId: z.string().max(40).optional(), customerType: z.enum(['WALK_IN', 'ONLINE']).default('WALK_IN'), saleDate: z.coerce.date().optional(), items: z.array(item).min(1).max(100),
  paymentMethod: z.enum(METHODS).default('CASH'), amountPaid: money.optional(), reference: z.string().trim().max(100).optional(),
  taxRate: z.coerce.number().min(0).max(100).default(0), notes: z.string().trim().max(1000).optional(),
})
export const cancelSchema = z.object({ reason: z.string().trim().min(3, 'Give a short reason').max(300) })
export const paymentSchema = z.object({ amount: z.coerce.number().positive().max(1e10), method: z.enum(METHODS), reference: z.string().trim().max(100).optional(), paidAt: z.coerce.date().optional() })
const date = z.string().regex(/^\d{4}-\d{2}-\d{2}$/)
export const listQuery = z.object({ q: z.string().trim().max(60).optional(), status: z.enum(['COMPLETED', 'CANCELLED']).optional(), from: date.optional(), to: date.optional(),
  page: z.coerce.number().int().min(1).default(1), pageSize: z.coerce.number().int().min(1).max(100).default(20) })
