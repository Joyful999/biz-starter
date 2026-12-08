import { prisma } from '../../config/prisma.js'
import { ApiError } from '../../utils/ApiError.js'
import { fromCents } from '../../utils/money.js'
import { nextNumber } from '../../utils/docNumber.js'
import { resolveRange, normDate } from '../../utils/dateRange.js'
import { audit } from '../../utils/audit.js'
import { calc } from '../invoices/invoices.service.js'
const full = { items: true, invoice: { select: { id: true, number: true } }, customer: { select: { id: true, name: true, phone: true, email: true, address: true } } }
const today = b => resolveRange({ range: 'today' }, b.timezone).start
const shape = (q, b) => ({ ...q, displayStatus: q.status === 'SENT' && q.validUntil && q.validUntil < today(b) ? 'EXPIRED' : q.status })   // expiry is derived, never stored
const totals = t => ({ subtotal: fromCents(t.subtotalCents), discountAmount: fromCents(t.discountCents), taxAmount: fromCents(t.taxCents), total: fromCents(t.totalCents) })
const items = lines => lines.map(l => ({ description: l.description, quantity: l.quantity, unitPrice: l.unitPrice, lineTotal: fromCents(l.lineTotalCents) }))
const dates = (d, b) => ({ issueDate: d.issueDate ? normDate(d.issueDate, b.timezone) : new Date(), validUntil: d.validUntil ? normDate(d.validUntil, b.timezone) : null })
const get = async (business, id, db = prisma) => { const q = await db.quotation.findFirst({ where: { id, businessId: business.id, deletedAt: null }, include: full }); if (!q) throw new ApiError(404, 'Quotation not found'); return q }
const checkCustomer = async (tx, business, d) => { if (d.customerId && !(await tx.customer.findFirst({ where: { id: d.customerId, businessId: business.id, deletedAt: null } }))) throw new ApiError(422, 'Customer not found') }

export async function create(user, business, d) {
  const t = calc(d)
  const q = await prisma.$transaction(async tx => { await checkCustomer(tx, business, d); const number = await nextNumber(tx, business.id, 'QUOTATION')
    return tx.quotation.create({ data: { businessId: business.id, customerId: d.customerId, number, currency: business.currency, ...dates(d, business), ...totals(t), taxName: d.taxName, taxRate: d.taxRate, terms: d.terms, createdById: user.id, items: { create: items(t.lines) } }, include: full }) })
  await audit({ userId: user.id, businessId: business.id, action: 'quotation.create', entity: 'Quotation', entityId: q.id, metadata: { number: q.number } }); return shape(q, business)
}
export async function update(user, business, id, d) {
  const t = calc(d)
  const q = await prisma.$transaction(async tx => { const cur = await get(business, id, tx); if (cur.status !== 'DRAFT') throw new ApiError(409, 'Only draft quotations can be edited'); await checkCustomer(tx, business, d)
    await tx.quotationItem.deleteMany({ where: { quotationId: id } })
    return tx.quotation.update({ where: { id }, data: { customerId: d.customerId ?? null, ...dates(d, business), ...totals(t), taxName: d.taxName, taxRate: d.taxRate, terms: d.terms, items: { create: items(t.lines) } }, include: full }) })
  await audit({ userId: user.id, businessId: business.id, action: 'quotation.update', entity: 'Quotation', entityId: id }); return shape(q, business)
}
export async function list(business, q) {
  const start = today(business)
  const status = !q.status ? {} : q.status === 'EXPIRED' ? { status: 'SENT', validUntil: { lt: start } } : q.status === 'SENT' ? { status: 'SENT', OR: [{ validUntil: null }, { validUntil: { gte: start } }] } : { status: q.status }
  const range = (q.from || q.to) && { issueDate: { ...(q.from && { gte: resolveRange({ range: 'custom', from: q.from, to: q.from }, business.timezone).start }), ...(q.to && { lt: resolveRange({ range: 'custom', from: q.to, to: q.to }, business.timezone).end }) } }
  const where = { businessId: business.id, deletedAt: null, ...status, ...range, ...(q.q && { AND: [{ OR: [{ number: { contains: q.q } }, { customer: { name: { contains: q.q } } }] }] }) }
  const [rows, total] = await Promise.all([prisma.quotation.findMany({ where, orderBy: [{ issueDate: 'desc' }, { createdAt: 'desc' }], skip: (q.page - 1) * q.pageSize, take: q.pageSize, include: { customer: { select: { id: true, name: true } } } }), prisma.quotation.count({ where })])
  return { quotations: rows.map(x => shape(x, business)), pagination: { page: q.page, pageSize: q.pageSize, total } }
}
export const getOne = async (business, id) => shape(await get(business, id), business)
const FROM = { SENT: ['DRAFT'], ACCEPTED: ['SENT'], REJECTED: ['SENT'] }
export async function setStatus(user, business, id, status) {
  const cur = await get(business, id)
  if (status === 'ACCEPTED' && shape(cur, business).displayStatus === 'EXPIRED') throw new ApiError(409, 'This quotation has expired')
  const r = await prisma.quotation.updateMany({ where: { id, businessId: business.id, deletedAt: null, status: { in: FROM[status] } }, data: { status } })
  if (r.count !== 1) throw new ApiError(409, `A ${cur.status.toLowerCase()} quotation cannot be marked ${status.toLowerCase()}`)
  await audit({ userId: user.id, businessId: business.id, action: `quotation.${status.toLowerCase()}`, entity: 'Quotation', entityId: id }); return getOne(business, id)
}
// Conversion: accepted quotations only, once only (quotationId is unique on Invoice). Creates a DRAFT invoice with copied lines.
export async function convert(user, business, id) {
  try {
    const inv = await prisma.$transaction(async tx => {
      const q = await get(business, id, tx)
      if (q.status !== 'ACCEPTED') throw new ApiError(409, 'Only accepted quotations can be converted')
      if (q.invoice) throw new ApiError(409, `Already converted to invoice ${q.invoice.number}`)
      const number = await nextNumber(tx, business.id, 'INVOICE')
      return tx.invoice.create({ data: { businessId: business.id, customerId: q.customerId, quotationId: q.id, number, status: 'DRAFT', currency: q.currency, issueDate: new Date(), subtotal: q.subtotal, discountAmount: q.discountAmount, taxName: q.taxName, taxRate: q.taxRate, taxAmount: q.taxAmount, total: q.total, createdById: user.id,
        items: { create: q.items.map(i => ({ description: i.description, quantity: i.quantity, unitPrice: i.unitPrice, lineTotal: i.lineTotal })) } } })
    })
    await audit({ userId: user.id, businessId: business.id, action: 'quotation.convert', entity: 'Quotation', entityId: id, metadata: { invoiceId: inv.id } }); return inv
  } catch (e) { if (e.code === 'P2002') throw new ApiError(409, 'This quotation was already converted'); throw e }
}
