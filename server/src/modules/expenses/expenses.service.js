import { prisma } from '../../config/prisma.js'
import { ApiError } from '../../utils/ApiError.js'
import { resolveRange, normDate } from '../../utils/dateRange.js'
import { audit } from '../../utils/audit.js'
const inc = { category: { select: { id: true, name: true } } }
async function checkCategory(business, id) { if (id && !(await prisma.expenseCategory.findFirst({ where: { id, businessId: business.id } }))) throw new ApiError(422, 'Category not found') }
const find = async (business, id) => { const e = await prisma.expense.findFirst({ where: { id, businessId: business.id }, include: inc }); if (!e) throw new ApiError(404, 'Expense not found'); return e }

export async function create(user, business, d) {
  await checkCategory(business, d.categoryId)
  const e = await prisma.expense.create({ data: { ...d, expenseDate: d.expenseDate ? normDate(d.expenseDate, business.timezone) : new Date(), businessId: business.id, currency: business.currency, createdById: user.id }, include: inc })
  await audit({ userId: user.id, businessId: business.id, action: 'expense.create', entity: 'Expense', entityId: e.id, metadata: { amount: e.amount } }); return e
}
export async function list(business, q) {
  const where = { businessId: business.id, ...(q.includeReversed !== 'true' && { reversedAt: null }), ...(q.categoryId && { categoryId: q.categoryId }),
    ...((q.from || q.to) && { expenseDate: { ...(q.from && { gte: resolveRange({ range: 'custom', from: q.from, to: q.from }, business.timezone).start }), ...(q.to && { lt: resolveRange({ range: 'custom', from: q.to, to: q.to }, business.timezone).end }) } }),
    ...(q.q && { OR: [{ description: { contains: q.q } }, { notes: { contains: q.q } }] }) }
  const [expenses, total, sum] = await Promise.all([
    prisma.expense.findMany({ where, orderBy: [{ expenseDate: 'desc' }, { createdAt: 'desc' }], skip: (q.page - 1) * q.pageSize, take: q.pageSize, include: inc }),
    prisma.expense.count({ where }), prisma.expense.aggregate({ where: { ...where, reversedAt: null }, _sum: { amount: true } })])
  return { expenses, summary: { total: sum._sum.amount ?? '0', currency: business.currency }, pagination: { page: q.page, pageSize: q.pageSize, total } }
}
export const get = find
export async function update(user, business, id, d) {
  const e = await find(business, id); if (e.reversedAt) throw new ApiError(409, 'Reversed expenses cannot be edited')
  await checkCategory(business, d.categoryId)
  const u = await prisma.expense.update({ where: { id }, data: { ...d, ...(d.expenseDate && { expenseDate: normDate(d.expenseDate, business.timezone) }) }, include: inc })
  await audit({ userId: user.id, businessId: business.id, action: 'expense.update', entity: 'Expense', entityId: id, metadata: { fields: Object.keys(d) } }); return u
}
// "Delete" is a reversal: the record and its history are kept, but it no longer counts toward totals.
export async function reverse(user, business, id, reason) {
  const r = await prisma.expense.updateMany({ where: { id, businessId: business.id, reversedAt: null }, data: { reversedAt: new Date(), reversalReason: reason } })
  if (r.count !== 1) { await find(business, id); throw new ApiError(409, 'This expense is already reversed') }
  await audit({ userId: user.id, businessId: business.id, action: 'expense.reverse', entity: 'Expense', entityId: id, metadata: { reason } }); return find(business, id)
}
export const listCategories = business => prisma.expenseCategory.findMany({ where: { businessId: business.id }, orderBy: { name: 'asc' } })
export async function createCategory(user, business, name) {
  if (await prisma.expenseCategory.findFirst({ where: { businessId: business.id, name } })) throw new ApiError(409, 'That category already exists')
  const c = await prisma.expenseCategory.create({ data: { businessId: business.id, name } })
  await audit({ userId: user.id, businessId: business.id, action: 'expense_category.create', entity: 'ExpenseCategory', entityId: c.id }); return c
}
