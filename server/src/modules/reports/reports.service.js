import { prisma } from '../../config/prisma.js'
import { ApiError } from '../../utils/ApiError.js'
import { resolveRange, dayKey, dayKeys } from '../../utils/dateRange.js'
import { toCents, fromCents } from '../../utils/money.js'
const sumC = (rows, f) => rows.reduce((s, r) => s + toCents(f(r)), 0)

// Estimated profit = sales (excluding tax) - expenses. It is an operational estimate, not an accounting statement.
export async function dashboard(business, q) {
  let range; try { range = resolveRange(q, business.timezone) } catch (e) { throw new ApiError(422, e.message) }
  const { start, end } = range, tz = business.timezone, id = business.id
  const [sales, expenses, byMethod, outstanding, recentSales, recentExpenses, lowStock] = await Promise.all([
    prisma.sale.findMany({ where: { businessId: id, status: 'COMPLETED', saleDate: { gte: start, lt: end } }, select: { saleDate: true, total: true, taxAmount: true } }),
    prisma.expense.findMany({ where: { businessId: id, reversedAt: null, expenseDate: { gte: start, lt: end } }, select: { expenseDate: true, amount: true } }),
    prisma.payment.groupBy({ by: ['method'], where: { businessId: id, voidedAt: null, saleId: { not: null }, paidAt: { gte: start, lt: end } }, _sum: { amount: true } }),
    prisma.sale.aggregate({ where: { businessId: id, status: 'COMPLETED' }, _sum: { total: true, amountPaid: true } }),
    prisma.sale.findMany({ where: { businessId: id, status: 'COMPLETED' }, orderBy: [{ saleDate: 'desc' }, { createdAt: 'desc' }], take: 5, select: { id: true, number: true, total: true, amountPaid: true, saleDate: true } }),
    prisma.expense.findMany({ where: { businessId: id, reversedAt: null }, orderBy: [{ expenseDate: 'desc' }, { createdAt: 'desc' }], take: 5, select: { id: true, description: true, amount: true, expenseDate: true } }),
    prisma.product.findMany({ where: { businessId: id, deletedAt: null, isActive: true, trackInventory: true, stockQty: { lte: prisma.product.fields.lowStockThreshold } }, orderBy: { stockQty: 'asc' }, take: 5, select: { id: true, name: true, stockQty: true, lowStockThreshold: true } }),
  ])
  const days = dayKeys(start, end, tz), monthly = days.length > 92, key = d => monthly ? d.slice(0, 7) : d
  const series = new Map(days.map(k => [key(k), { key: key(k), sales: 0, expenses: 0 }]))
  for (const s of sales) series.get(key(dayKey(s.saleDate, tz))).sales += toCents(s.total) - toCents(s.taxAmount)
  for (const e of expenses) series.get(key(dayKey(e.expenseDate, tz))).expenses += toCents(e.amount)
  const salesTotal = sumC(sales, s => s.total), salesNet = salesTotal - sumC(sales, s => s.taxAmount), exp = sumC(expenses, e => e.amount)
  return {
    currency: business.currency, range: { start, end, bucket: monthly ? 'month' : 'day' },
    totals: { sales: fromCents(salesTotal), expenses: fromCents(exp), estimatedProfit: fromCents(salesNet - exp), outstanding: fromCents(toCents(outstanding._sum.total ?? 0) - toCents(outstanding._sum.amountPaid ?? 0)), salesCount: sales.length },
    series: [...series.values()].map(p => ({ key: p.key, sales: p.sales / 100, expenses: p.expenses / 100, profit: (p.sales - p.expenses) / 100 })),
    byPaymentMethod: byMethod.map(m => ({ method: m.method, amount: Number(m._sum.amount ?? 0) })),
    recentSales, recentExpenses, lowStock: lowStock.map(p => ({ id: p.id, name: p.name, stockQty: String(p.stockQty), lowStockThreshold: String(p.lowStockThreshold) })),
  }
}
