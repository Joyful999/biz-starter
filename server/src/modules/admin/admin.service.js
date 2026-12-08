import { prisma } from '../../config/prisma.js'
import { ApiError } from '../../utils/ApiError.js'
import { audit } from '../../utils/audit.js'
import { mailConfigured, sendMail } from '../../utils/mailer.js'
import { TOOLS, TOOL_SLUGS } from '../../config/tools.js'
const parse = v => { try { return v ? JSON.parse(v) : null } catch { return null } }
const planOut = p => ({ ...p, features: parse(p.features) || [] })
const paging = q => ({ skip: (q.page - 1) * q.pageSize, take: q.pageSize })
const meta = (q, total) => ({ page: q.page, pageSize: q.pageSize, total })
const day = n => new Date(Date.now() - n * 864e5)
const dupe = (e, msg) => { if (e.code === 'P2002') throw new ApiError(409, msg); if (e.code === 'P2025') throw new ApiError(404, 'Not found'); throw e }

async function toolUsage() {
  const g = await prisma.toolEvent.groupBy({ by: ['tool', 'event'], where: { createdAt: { gte: day(30) } }, _count: true }), m = new Map()
  for (const r of g) { const t = m.get(r.tool) || { tool: r.tool, views: 0, downloads: 0 }; t[r.event === 'download' ? 'downloads' : 'views'] += r._count; m.set(r.tool, t) }
  return [...m.values()].sort((a, b) => b.views + b.downloads - (a.views + a.downloads))
}
export async function dashboard() {
  const u = { deletedAt: null, role: 'USER' }
  const [users, businesses, new7, new30, active30, usage, recent, recentToolActivity] = await Promise.all([prisma.user.count({ where: u }), prisma.business.count({ where: { deletedAt: null } }),
    prisma.user.count({ where: { ...u, createdAt: { gte: day(7) } } }), prisma.user.count({ where: { ...u, createdAt: { gte: day(30) } } }), prisma.user.count({ where: { ...u, lastLoginAt: { gte: day(30) } } }), toolUsage(),
    prisma.auditLog.findMany({ orderBy: { createdAt: 'desc' }, take: 6, include: { user: { select: { email: true } } } }),
    prisma.toolEvent.findMany({ orderBy: { createdAt: 'desc' }, take: 6, select: { id: true, tool: true, event: true, createdAt: true } })])
  return { users, businesses, newRegistrations: { last7Days: new7, last30Days: new30 }, activeUsers30Days: active30,
    toolUsage: { views: usage.reduce((s, t) => s + t.views, 0), downloads: usage.reduce((s, t) => s + t.downloads, 0) },
    recentToolActivity: recentToolActivity.map(e => ({ ...e, id: String(e.id) })), recentActivity: recent }
}
export async function listUsers(q) {
  const where = { deletedAt: null, ...(q.status && { status: q.status }), ...(q.q && { OR: [{ email: { contains: q.q } }, { name: { contains: q.q } }] }) }
  const [users, total] = await Promise.all([prisma.user.findMany({ where, orderBy: { createdAt: 'desc' }, ...paging(q), select: { id: true, email: true, name: true, role: true, status: true, lastLoginAt: true, createdAt: true, ownedBusinesses: { select: { id: true, name: true } } } }), prisma.user.count({ where })])
  return { users, pagination: meta(q, total) }
}
export async function userActivity(id) {
  const user = await prisma.user.findFirst({
    where: { id, deletedAt: null },
    select: {
      id: true, name: true, email: true, role: true, status: true, createdAt: true, lastLoginAt: true, lastActiveAt: true,
      ownedBusinesses: { select: { id: true, name: true, type: true, country: true, currency: true, onboardingCompleted: true, createdAt: true, deletedAt: true } },
    },
  })
  if (!user) throw new ApiError(404, 'User not found')
  const recordActions = ['invoice.create', 'quotation.convert', 'receipt.generate', 'sale.create', 'expense.create']
  const [records, toolEvents, recentActivity] = await Promise.all([
    prisma.auditLog.groupBy({ by: ['action', 'businessId'], where: { userId: id, action: { in: recordActions } }, _count: true }),
    prisma.auditLog.groupBy({
      by: ['entityId', 'action'],
      where: { userId: id, action: { in: ['tool.view', 'tool.download', 'receipt.generate'] }, entityId: { not: null } },
      _count: true,
    }),
    prisma.auditLog.findMany({
      where: { userId: id },
      orderBy: { createdAt: 'desc' },
      take: 10,
      select: { id: true, action: true, entity: true, entityId: true, createdAt: true, business: { select: { name: true } } },
    }),
  ])
  const businessActivity = new Map(user.ownedBusinesses.map(b => [b.id, {
    invoicesGenerated: 0, receiptsGenerated: 0, salesCreated: 0, expensesCreated: 0,
  }]))
  const activity = { invoicesGenerated: 0, receiptsGenerated: 0, salesCreated: 0, expensesCreated: 0 }
  const actionMetric = {
    'invoice.create': 'invoicesGenerated', 'quotation.convert': 'invoicesGenerated',
    'receipt.generate': 'receiptsGenerated', 'sale.create': 'salesCreated', 'expense.create': 'expensesCreated',
  }
  for (const row of records) {
    const metric = actionMetric[row.action], count = row._count
    activity[metric] += count
    const business = businessActivity.get(row.businessId)
    if (business) business[metric] += count
  }
  const toolCounts = new Map()
  for (const row of toolEvents) {
    const tool = row.entityId
    const counts = toolCounts.get(tool) || { tool, views: 0, downloads: 0 }
    if (row.action === 'tool.view') counts.views += row._count
    else counts.downloads += row._count
    toolCounts.set(tool, counts)
  }
  const toolsUsed = [...toolCounts.values()]
    .map(t => ({ ...t, title: TOOLS.find(([slug]) => slug === t.tool)?.[1] || t.tool, uses: t.views + t.downloads }))
    .sort((a, b) => b.uses - a.uses || a.title.localeCompare(b.title))
    .slice(0, 5)
  return {
    user: { id: user.id, name: user.name, email: user.email, role: user.role, status: user.status, createdAt: user.createdAt, lastLoginAt: user.lastLoginAt, lastActiveAt: user.lastActiveAt },
    activity,
    businesses: user.ownedBusinesses.map(b => ({
      id: b.id, name: b.name, type: b.type, country: b.country, currency: b.currency,
      onboardingCompleted: b.onboardingCompleted, createdAt: b.createdAt, deletedAt: b.deletedAt,
      activity: businessActivity.get(b.id),
    })),
    toolsUsed,
    recentActivity,
  }
}
const personalize = (value, user) => value
  .replace(/\{\{\s*name\s*\}\}/g, user.name.replace(/[\r\n]+/g, ' '))
  .replace(/\{\{\s*email\s*\}\}/g, user.email)
function assertMessageLength(value, max, field) {
  if (value.length > max) throw new ApiError(422, `Personalized ${field} exceeds the ${max}-character limit`)
}
export async function sendAdminMessage(admin, input) {
  const emailUnavailable = input.email && !mailConfigured()
  if (emailUnavailable && !input.notification) throw new ApiError(503, 'Email delivery is not configured')
  const where = input.recipient === 'all'
    ? { role: 'USER', status: 'ACTIVE', deletedAt: null }
    : { id: input.recipient, role: 'USER', status: 'ACTIVE', deletedAt: null }
  const users = await prisma.user.findMany({ where, select: { id: true, email: true, name: true } })
  if (!users.length) throw new ApiError(404, input.recipient === 'all' ? 'There are no active users to message' : 'Active user not found')
  const messages = users.map(user => ({
    user,
    subject: input.email ? personalize(input.emailSubject, user) : '',
    emailBody: input.email ? personalize(input.emailBody, user) : '',
    title: input.notification ? personalize(input.notificationTitle, user) : '',
    notificationBody: input.notification ? personalize(input.notificationBody, user) : '',
  }))
  for (const m of messages) {
    if (input.email) {
      if (/[\r\n]/.test(m.subject)) throw new ApiError(422, 'Personalized email subject must be a single line')
      assertMessageLength(m.subject, 150, 'email subject')
    }
    if (input.notification) {
      assertMessageLength(m.title, 150, 'notification title')
      assertMessageLength(m.notificationBody, 500, 'notification message')
    }
  }

  const notificationSent = input.notification
    ? (await prisma.notification.createMany({ data: messages.map(m => ({
      userId: m.user.id, type: 'admin_message', title: m.title, body: m.notificationBody,
    })) })).count
    : 0
  const failedRecipients = []
  let emailSent = 0, emailFailed = 0
  let emailError
  if (emailUnavailable) {
    emailFailed = users.length
    failedRecipients.push(...users.slice(0, 20).map(user => user.email))
    emailError = 'Email delivery is not configured'
  } else if (input.email) {
    let cursor = 0
    const worker = async () => {
      while (cursor < messages.length) {
        const message = messages[cursor++]
        try {
          const sent = await sendMail({ to: message.user.email, subject: message.subject, text: message.emailBody })
          if (!sent) throw new Error('Email delivery is unavailable')
          emailSent++
        } catch (error) {
          console.error('Admin message email delivery failed', { userId: message.user.id, error: error.message })
          emailFailed++
          if (failedRecipients.length < 20) failedRecipients.push(message.user.email)
        }
      }
    }
    await Promise.all(Array.from({ length: Math.min(5, messages.length) }, worker))
  }
  const result = {
    recipients: users.length,
    notificationSent,
    emailSent,
    emailFailed,
    failedRecipients,
    ...(emailError && { emailError }),
  }
  await audit({
    userId: admin.id, action: 'admin.message.send', entity: 'User',
    entityId: input.recipient === 'all' ? undefined : input.recipient,
    metadata: {
      recipientType: input.recipient === 'all' ? 'all' : 'individual',
      recipientCount: users.length, email: input.email, notification: input.notification,
      emailSent, emailFailed, notificationSent,
    },
  })
  return result
}
export async function setUserStatus(admin, id, status) {
  if (id === admin.id) throw new ApiError(409, 'You cannot change your own account status')
  const t = await prisma.user.findFirst({ where: { id, deletedAt: null } }); if (!t) throw new ApiError(404, 'User not found')
  if (t.role === 'SUPER_ADMIN') throw new ApiError(403, 'Super admin accounts cannot be suspended here')
  await prisma.$transaction([prisma.user.update({ where: { id }, data: { status } }), ...(status === 'SUSPENDED' ? [prisma.refreshToken.updateMany({ where: { userId: id, revokedAt: null }, data: { revokedAt: new Date() } })] : [])])
  await audit({ userId: admin.id, action: status === 'SUSPENDED' ? 'admin.user.suspend' : 'admin.user.activate', entity: 'User', entityId: id, metadata: { email: t.email } })
  return { id, status }
}
export async function listBusinesses(q) {
  const where = { deletedAt: null, ...(q.q && { OR: [{ name: { contains: q.q } }, { owner: { email: { contains: q.q } } }] }) }
  const [businesses, total] = await Promise.all([prisma.business.findMany({ where, orderBy: { createdAt: 'desc' }, ...paging(q), select: { id: true, name: true, type: true, country: true, currency: true, createdAt: true, owner: { select: { id: true, email: true, name: true, status: true } }, _count: { select: { customers: true, products: true, sales: true, invoices: true } } } }), prisma.business.count({ where })])
  return { businesses, pagination: meta(q, total) }   // metadata and counts only: no contact details or financial records
}
export async function listTools() {
  await prisma.publicTool.createMany({ data: TOOLS.map(([slug, title]) => ({ slug, title })), skipDuplicates: true })
  const [rows, usage] = await Promise.all([prisma.publicTool.findMany({ orderBy: { title: 'asc' } }), toolUsage()]), u = new Map(usage.map(x => [x.tool, x]))
  return { tools: rows.map(t => ({ ...t, views30d: u.get(t.slug)?.views ?? 0, downloads30d: u.get(t.slug)?.downloads ?? 0 })) }
}
export async function setTool(admin, slug, isPublished) {
  if (!TOOL_SLUGS.includes(slug)) throw new ApiError(404, 'Tool not found')
  const t = await prisma.publicTool.upsert({ where: { slug }, update: { isPublished }, create: { slug, title: TOOLS.find(x => x[0] === slug)[1], isPublished } })
  await audit({ userId: admin.id, action: isPublished ? 'admin.tool.publish' : 'admin.tool.unpublish', entity: 'PublicTool', entityId: slug }); return t
}
export async function listPlans() {
  const plans = await prisma.plan.findMany({ orderBy: { createdAt: 'asc' }, include: { _count: { select: { subscriptions: true } } } })
  return { plans: plans.map(planOut), note: 'Structure only. BizStarter launches free and no payments are collected.' }
}
export async function createPlan(admin, d) {
  try { const p = await prisma.plan.create({ data: { ...d, features: JSON.stringify(d.features ?? []) } }); await audit({ userId: admin.id, action: 'admin.plan.create', entity: 'Plan', entityId: p.id, metadata: { code: p.code } }); return planOut(p) } catch (e) { dupe(e, 'A plan with that code already exists') }
}
export async function updatePlan(admin, id, d) {
  try { const p = await prisma.plan.update({ where: { id }, data: { ...d, ...(d.features && { features: JSON.stringify(d.features) }) } }); await audit({ userId: admin.id, action: 'admin.plan.update', entity: 'Plan', entityId: id, metadata: { fields: Object.keys(d) } }); return planOut(p) } catch (e) { dupe(e) }
}
export async function activity(q) {
  const where = q.action ? { action: { contains: q.action } } : {}
  const [logs, total] = await Promise.all([prisma.auditLog.findMany({ where, orderBy: { createdAt: 'desc' }, ...paging(q), include: { user: { select: { email: true } } } }), prisma.auditLog.count({ where })])
  return { logs: logs.map(l => ({ ...l, metadata: parse(l.metadata) })), pagination: meta(q, total) }
}
export async function toolActivity(q) {
  const where = { ...(q.tool && { tool: { contains: q.tool } }), ...(q.event && { event: q.event }) }
  const [events, total] = await Promise.all([
    prisma.toolEvent.findMany({ where, orderBy: { createdAt: 'desc' }, ...paging(q), select: { id: true, tool: true, event: true, createdAt: true } }),
    prisma.toolEvent.count({ where }),
  ])
  return { events: events.map(e => ({ ...e, id: String(e.id) })), pagination: meta(q, total) }
}
export const settings = () => ({ environment: process.env.NODE_ENV || 'development', smtpConfigured: Boolean(process.env.SMTP_HOST), cloudinaryConfigured: Boolean(process.env.CLOUDINARY_URL), version: '0.1.0' })
