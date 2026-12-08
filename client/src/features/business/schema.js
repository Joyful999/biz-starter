import { z } from 'zod'
export const BUSINESS_TYPES = ['Retail / shop', 'Services', 'Freelancer', 'Food & beverage', 'Wholesale / distribution', 'Manufacturing', 'Other']
export const COUNTRIES = [['NG', 'Nigeria'], ['US', 'United States']], CURRENCIES = [['NGN', 'Nigerian Naira (NGN)'], ['USD', 'US Dollar (USD)']]
const emptyOr = s => s.or(z.literal(''))
export const businessSchema = z.object({
  name: z.string().trim().min(2, 'Enter your business name').max(120),
  type: z.string().max(80).optional(), description: z.string().max(500, 'Keep it under 500 characters').optional(),
  email: emptyOr(z.string().trim().email('Enter a valid email')).optional(), phone: z.string().max(30).optional(), address: z.string().max(300).optional(),
  country: z.enum(['NG', 'US']), currency: z.enum(['NGN', 'USD']),
  logoUrl: emptyOr(z.string().url('Enter a full URL, e.g. https://…')).optional(),
  taxName: z.string().max(30).optional(), taxRate: z.union([z.literal(''), z.coerce.number({ invalid_type_error: 'Enter a number' }).min(0, 'Min 0').max(100, 'Max 100')]).optional(), taxInclusive: z.boolean().optional(),
})
export const STEP_FIELDS = [['name', 'type', 'description'], ['email', 'phone', 'address', 'country', 'currency'], ['logoUrl', 'taxName', 'taxRate', 'taxInclusive']]
export const cleanPayload = v => Object.fromEntries(Object.entries(v).filter(([, x]) => x !== '' && x !== undefined && !(typeof x === 'number' && Number.isNaN(x))))
export const toFormValues = b => ({ name: b.name || '', type: b.type || '', description: b.description || '', email: b.email || '', phone: b.phone || '', address: b.address || '', country: b.country, currency: b.currency,
  logoUrl: b.logoUrl || '', taxName: b.taxName || '', taxRate: b.taxRate ?? '', taxInclusive: !!b.taxInclusive })
