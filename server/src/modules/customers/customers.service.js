import { Prisma } from '@prisma/client'
import { prisma } from '../../config/prisma.js'
import { ApiError } from '../../utils/ApiError.js'
import { audit } from '../../utils/audit.js'
const find = async (business, id) => { const c = await prisma.customer.findFirst({ where: { id, businessId: business.id, deletedAt: null } }); if (!c) throw new ApiError(404, 'Customer not found'); return c }

export async function list(business, q) {
  const where = { businessId: business.id, deletedAt: null, ...(q.q && { OR: [{ name: { contains: q.q } }, { phone: { contains: q.q } }, { email: { contains: q.q } }] }) }
  const [customers, total] = await Promise.all([prisma.customer.findMany({ where, orderBy: { name: 'asc' }, skip: (q.page - 1) * q.pageSize, take: q.pageSize }), prisma.customer.count({ where })])
  const ids = customers.map(c => c.id)
  const rows = ids.length ? await prisma.$queryRaw`SELECT customerId, SUM(total - amountPaid) AS balance FROM Sale WHERE businessId = ${business.id} AND status = 'COMPLETED' AND customerId IN (${Prisma.join(ids)}) GROUP BY customerId` : []
  const bal = new Map(rows.map(r => [r.customerId, Number(r.balance).toFixed(2)]))
  return { customers: customers.map(c => ({ ...c, outstanding: bal.get(c.id) ?? '0.00' })), pagination: { page: q.page, pageSize: q.pageSize, total } }
}
export async function profile(business, id) {
  const customer = await find(business, id), bid = business.id
  const [sales, invoices, agg, sb, ib] = await Promise.all([
    prisma.sale.findMany({ where: { businessId: bid, customerId: id }, orderBy: { saleDate: 'desc' }, take: 20, select: { id: true, number: true, saleDate: true, total: true, amountPaid: true, status: true, currency: true } }),
    prisma.invoice.findMany({ where: { businessId: bid, customerId: id, deletedAt: null }, orderBy: { issueDate: 'desc' }, take: 20, select: { id: true, number: true, issueDate: true, total: true, amountPaid: true, status: true, currency: true } }),
    prisma.sale.aggregate({ where: { businessId: bid, customerId: id, status: 'COMPLETED' }, _sum: { total: true }, _count: true }),
    prisma.$queryRaw`SELECT COALESCE(SUM(total - amountPaid),0) AS b FROM Sale WHERE businessId = ${bid} AND customerId = ${id} AND status = 'COMPLETED'`,
    prisma.$queryRaw`SELECT COALESCE(SUM(total - amountPaid),0) AS b FROM Invoice WHERE businessId = ${bid} AND customerId = ${id} AND deletedAt IS NULL AND status IN ('ISSUED','PARTIALLY_PAID','OVERDUE')`])
  return { customer, sales, invoices, totals: { totalSpent: String(agg._sum.total ?? '0'), saleCount: agg._count, outstanding: (Number(sb[0].b) + Number(ib[0].b)).toFixed(2), currency: business.currency } }
}
export async function create(user, business, d) {
  const c = await prisma.customer.create({ data: { ...d, businessId: business.id } })
  await audit({ userId: user.id, businessId: business.id, action: 'customer.create', entity: 'Customer', entityId: c.id }); return c
}
export async function update(user, business, id, d) {
  await find(business, id); const c = await prisma.customer.update({ where: { id }, data: d })
  await audit({ userId: user.id, businessId: business.id, action: 'customer.update', entity: 'Customer', entityId: id, metadata: { fields: Object.keys(d) } }); return c
}
export async function remove(user, business, id) {   // soft delete: past sales and invoices keep their link
  await find(business, id); await prisma.customer.update({ where: { id }, data: { deletedAt: new Date() } })
  await audit({ userId: user.id, businessId: business.id, action: 'customer.delete', entity: 'Customer', entityId: id })
}
