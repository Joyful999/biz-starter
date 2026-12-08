import { z } from 'zod'
const paging = { page: z.coerce.number().int().min(1).default(1), pageSize: z.coerce.number().int().min(1).max(100).default(20) }
const opt = n => z.string().trim().max(n).optional().transform(v => v === '' ? null : v)
export const usersQuery = z.object({ q: z.string().trim().max(80).optional(), status: z.enum(['ACTIVE', 'SUSPENDED']).optional(), ...paging })
export const businessesQuery = z.object({ q: z.string().trim().max(80).optional(), ...paging })
export const activityQuery = z.object({ action: z.string().trim().max(60).optional(), ...paging })
export const toolActivityQuery = z.object({ tool: z.string().trim().max(60).optional(), event: z.enum(['view', 'download']).optional(), ...paging })
export const statusSchema = z.object({ status: z.enum(['ACTIVE', 'SUSPENDED']) })
export const toolSchema = z.object({ isPublished: z.boolean() })
export const messageSchema = z.object({
  recipient: z.union([z.literal('all'), z.string().trim().min(1).max(191)]),
  email: z.boolean().default(false),
  notification: z.boolean().default(false),
  emailSubject: z.string().trim().max(150).optional(),
  emailBody: z.string().trim().max(5000).optional(),
  notificationTitle: z.string().trim().max(150).optional(),
  notificationBody: z.string().trim().max(500).optional(),
}).strict().superRefine((d, ctx) => {
  if (!d.email && !d.notification) ctx.addIssue({ code: 'custom', message: 'Select at least one delivery method' })
  if (d.email && !d.emailSubject) ctx.addIssue({ code: 'custom', path: ['emailSubject'], message: 'Email subject is required' })
  if (d.email && !d.emailBody) ctx.addIssue({ code: 'custom', path: ['emailBody'], message: 'Email message is required' })
  if (d.email && /[\r\n]/.test(d.emailSubject || '')) ctx.addIssue({ code: 'custom', path: ['emailSubject'], message: 'Email subject must be a single line' })
  if (d.notification && !d.notificationTitle) ctx.addIssue({ code: 'custom', path: ['notificationTitle'], message: 'Notification title is required' })
  if (d.notification && !d.notificationBody) ctx.addIssue({ code: 'custom', path: ['notificationBody'], message: 'Notification message is required' })
})
const plan = { name: z.string().trim().min(2).max(60), description: opt(300), monthlyPrice: z.coerce.number().min(0).max(1e7).default(0), currency: z.enum(['NGN', 'USD']).default('USD'), features: z.array(z.string().trim().min(1).max(60)).max(30).default([]), isActive: z.boolean().default(true) }
export const createPlanSchema = z.object({ code: z.string().trim().regex(/^[a-z0-9_-]{2,40}$/, 'Lowercase letters, numbers, - or _'), ...plan })
export const updatePlanSchema = z.object(plan).partial().strict()
