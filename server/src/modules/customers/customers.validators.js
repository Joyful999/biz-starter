import { z } from 'zod'
const opt = n => z.string().trim().max(n).optional().transform(v => v === '' ? null : v)
const base = { name: z.string().trim().min(2).max(150), phone: opt(30), email: z.string().trim().email().max(150).or(z.literal('')).optional().transform(v => v === '' ? null : v), address: opt(300), notes: opt(1000) }
export const createCustomerSchema = z.object(base)
export const updateCustomerSchema = z.object(base).partial().strict()
export const listQuery = z.object({ q: z.string().trim().max(60).optional(), page: z.coerce.number().int().min(1).default(1), pageSize: z.coerce.number().int().min(1).max(100).default(20) })
