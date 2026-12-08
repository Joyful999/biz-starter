import { prisma } from '../../config/prisma.js'
import { ApiError } from '../../utils/ApiError.js'
import { calcSale, toCents, fromCents } from '../../utils/money.js'
import { nextNumber } from '../../utils/docNumber.js'
import { resolveRange, normDate } from '../../utils/dateRange.js'
import { notifyIfLow } from '../products/products.service.js'
import { audit } from '../../utils/audit.js'
const full = { items: true, payments: { orderBy: { paidAt: 'asc' } }, customer: { select: { id: true, name: true } } }

export async function createSale(user, business, d) {
  let t; try { t = calcSale({ lines: d.items, taxRate: d.taxRate }) } catch (e) { throw new ApiError(422, e.message) }
  const paid = d.amountPaid === undefined ? t.totalCents : toCents(d.amountPaid)
  if (paid > t.totalCents) throw new ApiError(422, 'Amount paid cannot exceed the sale total')
  const sale = await prisma.$transaction(async tx => {
    if (d.customerId && !(await tx.customer.findFirst({ where: { id: d.customerId, businessId: business.id, deletedAt: null } }))) throw new ApiError(422, 'Customer not found')
    const ids = [...new Set(d.items.map(i => i.productId).filter(Boolean))]
    const products = new Map((await tx.product.findMany({ where: { id: { in: ids }, businessId: business.id, deletedAt: null, isActive: true } })).map(p => [p.id, p]))
    if (products.size !== ids.length) throw new ApiError(422, 'One or more products were not found')
    const number = await nextNumber(tx, business.id, 'SALE')
    const created = await tx.sale.create({ data: {
      businessId: business.id, customerId: d.customerId, customerType: d.customerType, number, currency: business.currency, subtotal: fromCents(t.subtotalCents), discountAmount: fromCents(t.discountCents),
      taxAmount: fromCents(t.taxCents), total: fromCents(t.totalCents), amountPaid: fromCents(paid), saleDate: d.saleDate ? normDate(d.saleDate, business.timezone) : new Date(), notes: d.notes, createdById: user.id,
      items: { create: t.lines.map(l => ({ productId: l.productId, description: l.description, quantity: l.quantity, unitPrice: l.unitPrice, unitCost: products.get(l.productId)?.costPrice ?? 0, discountAmount: l.discountAmount, lineTotal: fromCents(l.lineTotalCents) })) } } })
    if (paid > 0) await tx.payment.create({ data: { businessId: business.id, saleId: created.id, amount: fromCents(paid), currency: business.currency, method: d.paymentMethod, reference: d.reference, paidAt: created.saleDate, createdById: user.id } })
    for (const l of t.lines) {
      const p = products.get(l.productId); if (!p?.trackInventory) continue
      // Conditional decrement: succeeds only if enough stock remains, so stock can never go negative even under concurrency.
      const r = await tx.product.updateMany({ where: { id: p.id, businessId: business.id, stockQty: { gte: l.quantity } }, data: { stockQty: { decrement: l.quantity } } })
      if (r.count !== 1) throw new ApiError(409, `Not enough stock for "${p.name}"`)
      const after = await tx.product.findUnique({ where: { id: p.id }, select: { stockQty: true } })
      await tx.stockMovement.create({ data: { businessId: business.id, productId: p.id, saleId: created.id, type: 'SALE', quantityChange: -l.quantity, balanceAfter: after.stockQty, createdById: user.id } })
      await notifyIfLow(tx, business, p, p.stockQty, after.stockQty)
    }
    return tx.sale.findUnique({ where: { id: created.id }, include: full })
  })
  await audit({ userId: user.id, businessId: business.id, action: 'sale.create', entity: 'Sale', entityId: sale.id, metadata: { number: sale.number, total: sale.total } })
  return sale
}

export async function listSales(business, q) {
  const where = { businessId: business.id, ...(q.status && { status: q.status }),
    ...((q.from || q.to) && { saleDate: { ...(q.from && { gte: resolveRange({ range: 'custom', from: q.from, to: q.from }, business.timezone).start }), ...(q.to && { lt: resolveRange({ range: 'custom', from: q.to, to: q.to }, business.timezone).end }) } }),
    ...(q.q && { OR: [{ number: { contains: q.q } }, { customer: { name: { contains: q.q } } }, { items: { some: { description: { contains: q.q } } } }] }) }
  const [sales, total] = await Promise.all([
    prisma.sale.findMany({ where, orderBy: [{ saleDate: 'desc' }, { createdAt: 'desc' }], skip: (q.page - 1) * q.pageSize, take: q.pageSize, include: { customer: { select: { id: true, name: true } }, _count: { select: { items: true } } } }),
    prisma.sale.count({ where })])
  return { sales, pagination: { page: q.page, pageSize: q.pageSize, total } }
}
export async function getSale(business, id) {
  const s = await prisma.sale.findFirst({ where: { id, businessId: business.id }, include: full })   // business scope is part of every lookup
  if (!s) throw new ApiError(404, 'Sale not found'); return s
}
export async function addPayment(user, business, id, d) {
  const sale = await prisma.$transaction(async tx => {
    const s = await tx.sale.findFirst({ where: { id, businessId: business.id } })
    if (!s) throw new ApiError(404, 'Sale not found'); if (s.status !== 'COMPLETED') throw new ApiError(409, 'Cannot add a payment to a cancelled sale')
    const amt = toCents(d.amount), bal = toCents(s.total) - toCents(s.amountPaid)
    if (amt > bal) throw new ApiError(422, 'Payment exceeds the outstanding balance')
    const r = await tx.sale.updateMany({ where: { id, businessId: business.id, status: 'COMPLETED', amountPaid: s.amountPaid }, data: { amountPaid: fromCents(toCents(s.amountPaid) + amt) } })
    if (r.count !== 1) throw new ApiError(409, 'This sale was changed by someone else. Reload and try again.')
    await tx.payment.create({ data: { businessId: business.id, saleId: id, amount: fromCents(amt), currency: s.currency, method: d.method, reference: d.reference, paidAt: d.paidAt ?? new Date(), createdById: user.id } })
    return tx.sale.findUnique({ where: { id }, include: full })
  })
  await audit({ userId: user.id, businessId: business.id, action: 'sale.payment', entity: 'Sale', entityId: id, metadata: { amount: d.amount } })
  return sale
}
// Cancellation never deletes: the sale is marked cancelled, payments are voided, tracked stock is restored with reversal movements.
export async function cancelSale(user, business, id, reason) {
  const sale = await prisma.$transaction(async tx => {
    const r = await tx.sale.updateMany({ where: { id, businessId: business.id, status: 'COMPLETED' }, data: { status: 'CANCELLED', cancelledAt: new Date(), cancelReason: reason } })
    if (r.count !== 1) { if (!(await tx.sale.findFirst({ where: { id, businessId: business.id } }))) throw new ApiError(404, 'Sale not found'); throw new ApiError(409, 'This sale is already cancelled') }
    await tx.payment.updateMany({ where: { saleId: id, voidedAt: null }, data: { voidedAt: new Date() } })
    const moves = await tx.stockMovement.findMany({ where: { saleId: id, type: 'SALE', businessId: business.id } })
    for (const m of moves) {
      const qty = Math.abs(Number(m.quantityChange))
      await tx.product.update({ where: { id: m.productId }, data: { stockQty: { increment: qty } } })
      const after = await tx.product.findUnique({ where: { id: m.productId }, select: { stockQty: true } })
      await tx.stockMovement.create({ data: { businessId: business.id, productId: m.productId, saleId: id, type: 'SALE_REVERSAL', quantityChange: qty, balanceAfter: after.stockQty, reason: `Sale cancelled: ${reason}`, createdById: user.id } })
    }
    return tx.sale.findUnique({ where: { id }, include: full })
  })
  await audit({ userId: user.id, businessId: business.id, action: 'sale.cancel', entity: 'Sale', entityId: id, metadata: { reason } })
  return sale
}
