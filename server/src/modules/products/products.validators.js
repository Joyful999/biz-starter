import { z } from 'zod'
const money = z.coerce.number().min(0).max(1e10), qty = z.coerce.number().min(0).max(1e8)
const opt = n => z.string().trim().max(n).optional().transform(v => v === '' ? null : v)   // '' clears a field
const base = { name: z.string().trim().min(1).max(150), sku: opt(60), description: opt(1000), category: opt(80), costPrice: money.default(0), sellingPrice: money.default(0),
  trackInventory: z.boolean().default(true), lowStockThreshold: qty.default(0), isActive: z.boolean().default(true) }
export const createProductSchema = z.object({ ...base, stockQty: qty.default(0) })
export const updateProductSchema = z.object(base).partial().strict()   // stock changes only via adjust-stock or sales
export const adjustSchema = z.object({ type: z.enum(['IN', 'OUT']), quantity: z.coerce.number().positive().max(1e8), reason: z.string().trim().min(3, 'Give a short reason').max(300) })
export const listQuery = z.object({ q: z.string().trim().max(60).optional(), category: z.string().max(80).optional(), status: z.enum(['active', 'inactive', 'all']).default('all'), lowStock: z.enum(['true', 'false']).default('false'),
  page: z.coerce.number().int().min(1).default(1), pageSize: z.coerce.number().int().min(1).max(100).default(20) })
export const movementQuery = z.object({ productId: z.string().max(40).optional(), page: z.coerce.number().int().min(1).default(1), pageSize: z.coerce.number().int().min(1).max(100).default(20) })
