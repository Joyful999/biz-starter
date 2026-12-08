import { prisma } from '../../config/prisma.js'
import { ApiError } from '../../utils/ApiError.js'
import { calcDocument, toCents, fromCents } from '../../utils/money.js'
import { nextNumber } from '../../utils/docNumber.js'
import { resolveRange, normDate } from '../../utils/dateRange.js'
import { audit } from '../../utils/audit.js'
const full = { items: true, payments: { orderBy: { paidAt: 'asc' } }, customer: { select: { id: true, name: true, phone: true, email: true, address: true } } }
const today = b => resolveRange({ range: 'today' }, b.timezone).start
// Overdue is derived from the due date (never stored), so it is always current without a scheduled job.
const shape = (inv, b) => ({ ...inv, balance: fromCents(toCents(inv.total) - toCents(inv.amountPaid)),
  displayStatus: ['ISSUED', 'PARTIALLY_PAID'].includes(inv.status) && inv.dueDate && inv.dueDate < today(b) ? 'OVERDUE' : inv.status })
export const calc = d => { try { return calcDocument(d) } catch (e) { throw new ApiError(422, e.message) } }
export const lineData = lines => lines.map(l => ({ description: l.description, quantity: l.quantity, unitPrice: l.unitPrice, lineTotal: fromCents(l.lineTotalCents), ...(l.productId && { productId: l.productId }) }))
async function checkRefs(tx, business, d) {
  if (d.customerId && !(await tx.customer.findFirst({ where: { id: d.customerId, businessId: business.id, deletedAt: null } }))) throw new ApiError(422, 'Customer not found')
  const ids = [...new Set(d.items.map(i => i.productId).filter(Boolean))]
  if (ids.length && (await tx.product.count({ where: { id: { in: ids }, businessId: business.id, deletedAt: null } })) !== ids.length) throw new ApiError(422, 'One or more products were not found')
}
const totals = t => ({ subtotal: fromCents(t.subtotalCents), discountAmount: fromCents(t.discountCents), taxAmount: fromCents(t.taxCents), total: fromCents(t.totalCents) })
const dates = (d, b) => ({ issueDate: d.issueDate ? normDate(d.issueDate, b.timezone) : new Date(), dueDate: d.dueDate ? normDate(d.dueDate, b.timezone) : null })
const get = async (business, id, db = prisma) => { const i = await db.invoice.findFirst({ where: { id, businessId: business.id, deletedAt: null }, include: full }); if (!i) throw new ApiError(404, 'Invoice not found'); return i }

export async function create(user, business, d) {
  const t = calc(d)
  const inv = await prisma.$transaction(async tx => {
    await checkRefs(tx, business, d)
    const number = await nextNumber(tx, business.id, 'INVOICE')
    return tx.invoice.create({ data: { businessId: business.id, customerId: d.customerId, number, status: d.issue ? 'ISSUED' : 'DRAFT', currency: business.currency, ...dates(d, business), ...totals(t),
      taxName: d.taxName, taxRate: d.taxRate, notes: d.notes, createdById: user.id, items: { create: lineData(t.lines) } }, include: full })
  })
  await audit({ userId: user.id, businessId: business.id, action: 'invoice.create', entity: 'Invoice', entityId: inv.id, metadata: { number: inv.number, status: inv.status } })
  return shape(inv, business)
}
export async function update(user, business, id, d) {
  const t = calc(d)
  const inv = await prisma.$transaction(async tx => {
    const cur = await get(business, id, tx); if (cur.status !== 'DRAFT') throw new ApiError(409, 'Only draft invoices can be edited')
    await checkRefs(tx, business, d); await tx.invoiceItem.deleteMany({ where: { invoiceId: id } })
    return tx.invoice.update({ where: { id }, data: { customerId: d.customerId ?? null, ...dates(d, business), ...totals(t), taxName: d.taxName, taxRate: d.taxRate, notes: d.notes, items: { create: lineData(t.lines) } }, include: full })
  })
  await audit({ userId: user.id, businessId: business.id, action: 'invoice.update', entity: 'Invoice', entityId: id }); return shape(inv, business)
}
export async function list(business, q) {
  const start = today(business), open = ['ISSUED', 'PARTIALLY_PAID']
  const status = !q.status ? {} : q.status === 'OVERDUE' ? { status: { in: open }, dueDate: { lt: start } } : open.includes(q.status) ? { status: q.status, OR: [{ dueDate: null }, { dueDate: { gte: start } }] } : { status: q.status }
  const range = (q.from || q.to) && { issueDate: { ...(q.from && { gte: resolveRange({ range: 'custom', from: q.from, to: q.from }, business.timezone).start }), ...(q.to && { lt: resolveRange({ range: 'custom', from: q.to, to: q.to }, business.timezone).end }) } }
  const where = { businessId: business.id, deletedAt: null, ...status, ...range, ...(q.q && { AND: [{ OR: [{ number: { contains: q.q } }, { customer: { name: { contains: q.q } } }] }] }) }
  const [rows, total] = await Promise.all([prisma.invoice.findMany({ where, orderBy: [{ issueDate: 'desc' }, { createdAt: 'desc' }], skip: (q.page - 1) * q.pageSize, take: q.pageSize, include: { customer: { select: { id: true, name: true } } } }), prisma.invoice.count({ where })])
  return { invoices: rows.map(i => shape(i, business)), pagination: { page: q.page, pageSize: q.pageSize, total } }
}
export const getOne = async (business, id) => shape(await get(business, id), business)
export async function issue(user, business, id) {
  const r = await prisma.invoice.updateMany({ where: { id, businessId: business.id, status: 'DRAFT', deletedAt: null }, data: { status: 'ISSUED' } })
  if (r.count !== 1) { await get(business, id); throw new ApiError(409, 'Only draft invoices can be issued') }
  await audit({ userId: user.id, businessId: business.id, action: 'invoice.issue', entity: 'Invoice', entityId: id }); return getOne(business, id)
}
export async function cancel(user, business, id) {
  const r = await prisma.invoice.updateMany({ where: { id, businessId: business.id, status: { in: ['DRAFT', 'ISSUED'] }, amountPaid: 0, deletedAt: null }, data: { status: 'CANCELLED' } })
  if (r.count !== 1) { await get(business, id); throw new ApiError(409, 'This invoice cannot be cancelled (it has payments or is already closed)') }
  await audit({ userId: user.id, businessId: business.id, action: 'invoice.cancel', entity: 'Invoice', entityId: id }); return getOne(business, id)
}
export async function removeDraft(user, business, id) {
  const r = await prisma.invoice.updateMany({ where: { id, businessId: business.id, status: 'DRAFT', deletedAt: null }, data: { deletedAt: new Date() } })
  if (r.count !== 1) { await get(business, id); throw new ApiError(409, 'Only draft invoices can be deleted') }
  await audit({ userId: user.id, businessId: business.id, action: 'invoice.delete_draft', entity: 'Invoice', entityId: id })
}
// Payments are separate records. The invoice balance and status are updated in the same transaction, with an optimistic guard on amountPaid.
export async function addPayment(user, business, id, d) {
  const out = await prisma.$transaction(async tx => {
    const inv = await get(business, id, tx)
    if (!['ISSUED', 'PARTIALLY_PAID'].includes(inv.status)) throw new ApiError(409, inv.status === 'DRAFT' ? 'Issue the invoice before recording payments' : 'This invoice no longer accepts payments')
    const amt = toCents(d.amount), paid = toCents(inv.amountPaid), total = toCents(inv.total)
    if (amt > total - paid) throw new ApiError(422, 'Payment exceeds the outstanding balance')
    const newPaid = paid + amt, status = newPaid >= total ? 'PAID' : 'PARTIALLY_PAID'
    const r = await tx.invoice.updateMany({ where: { id, businessId: business.id, amountPaid: inv.amountPaid, status: inv.status }, data: { amountPaid: fromCents(newPaid), status } })
    if (r.count !== 1) throw new ApiError(409, 'This invoice was changed by someone else. Reload and try again.')
    await tx.payment.create({ data: { businessId: business.id, invoiceId: id, amount: fromCents(amt), currency: inv.currency, method: d.method, reference: d.reference, paidAt: d.paidAt ? normDate(d.paidAt, business.timezone) : new Date(), createdById: user.id } })
    return get(business, id, tx)
  })
  await audit({ userId: user.id, businessId: business.id, action: 'invoice.payment', entity: 'Invoice', entityId: id, metadata: { amount: d.amount, status: out.status } }); return shape(out, business)
}
