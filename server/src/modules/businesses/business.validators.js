import { z } from 'zod'
export const COUNTRIES = ['NG', 'US'], CURRENCIES = ['NGN', 'USD']
const opt = (n) => z.string().trim().max(n).optional().or(z.literal('').transform(() => undefined))
const base = {
  name: z.string().trim().min(2).max(120), type: opt(80), description: opt(500), email: z.string().trim().email().max(150).optional().or(z.literal('').transform(() => undefined)),
  phone: opt(30), address: opt(300), country: z.enum(COUNTRIES).default('NG'), currency: z.enum(CURRENCIES).default('NGN'),
  logoUrl: z.string().url().max(500).optional().or(z.literal('').transform(() => undefined)),
  taxName: opt(30), taxRate: z.coerce.number().min(0).max(100).optional(), taxInclusive: z.boolean().optional(),
}
export const createBusinessSchema = z.object(base)
export const updateBusinessSchema = z.object(base).partial().strict()
export const settingsSchema = z.object({ taxName: base.taxName, taxRate: base.taxRate, taxInclusive: base.taxInclusive, timezone: z.string().max(60).optional() }).strict()
