import { z } from 'zod'
const METHODS = ['CASH', 'BANK_TRANSFER', 'CARD', 'OTHER']
const base = { description: z.string().trim().min(2).max(200), categoryId: z.string().max(40).optional(), amount: z.coerce.number().positive().max(1e10),
  paymentMethod: z.enum(METHODS).default('CASH'), expenseDate: z.coerce.date().optional(), notes: z.string().trim().max(1000).optional() }
export const createExpenseSchema = z.object(base)
export const updateExpenseSchema = z.object(base).partial().strict()
export const reverseSchema = z.object({ reason: z.string().trim().min(3).max(300) })
export const categorySchema = z.object({ name: z.string().trim().min(2).max(80) })
const date = z.string().regex(/^\d{4}-\d{2}-\d{2}$/)
export const listQuery = z.object({ q: z.string().trim().max(60).optional(), categoryId: z.string().max(40).optional(), from: date.optional(), to: date.optional(), includeReversed: z.enum(['true', 'false']).default('false'),
  page: z.coerce.number().int().min(1).default(1), pageSize: z.coerce.number().int().min(1).max(100).default(20) })
