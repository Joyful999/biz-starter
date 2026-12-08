import { prisma } from '../../config/prisma.js'
import { toCents, fromCents } from '../../utils/money.js'
import { resolveRange } from '../../utils/dateRange.js'
const MAX = 5000, EST = 'Estimated operational figures from recorded sales and expenses. Not a certified financial statement.'
const METHOD = { CASH: 'Cash', BANK_TRANSFER: 'Bank transfer', CARD: 'Card', OTHER: 'Other' }
const c = (key, label, type = 'text') => ({ key, label, type })
const S = (label, value, type = 'money') => ({ label, value, type })
const D = v => Number(v ?? 0)
const bal = (t, p) => fromCents(toCents(t) - toCents(p))
const done = (b, title, range, columns, rows, summary, extra = {}) => ({ title, currency: b.currency, range: range && { start: range.start, end: range.end }, columns, rows, summary, ...extra })
const money = (b, l) => `${l} (${b.currency})`

async function sales(b, r) {
  const where = { businessId: b.id, status: 'COMPLETED', saleDate: { gte: r.start, lt: r.end } }
  const [rows, a] = await Promise.all([prisma.sale.findMany({ where, orderBy: { saleDate: 'asc' }, take: MAX + 1, include: { customer: { select: { name: true } } } }), prisma.sale.aggregate({ where, _sum: { subtotal: true, discountAmount: true, taxAmount: true, total: true, amountPaid: true }, _count: true })])
  return done(b, 'Sales report', r, [c('number', 'Number'), c('date', 'Date', 'date'), c('customer', 'Customer'), c('subtotal', money(b, 'Subtotal'), 'money'), c('discount', money(b, 'Discount'), 'money'), c('tax', money(b, 'Tax'), 'money'), c('total', money(b, 'Total'), 'money'), c('paid', money(b, 'Paid'), 'money'), c('balance', money(b, 'Balance'), 'money')],
    rows.slice(0, MAX).map(s => ({ number: s.number, date: s.saleDate, customer: s.customer?.name || 'Walk-in', subtotal: s.subtotal, discount: s.discountAmount, tax: s.taxAmount, total: s.total, paid: s.amountPaid, balance: bal(s.total, s.amountPaid) })),
    [S('Completed sales', a._count, 'number'), S('Total sales', D(a._sum.total)), S('Tax included in total', D(a._sum.taxAmount)), S('Amount received', D(a._sum.amountPaid)), S('Unpaid balance', bal(D(a._sum.total), D(a._sum.amountPaid)))],
    { truncated: rows.length > MAX, note: 'Cancelled sales are excluded.' })
}
async function expenseGroups(b, r) {
  const g = await prisma.expense.groupBy({ by: ['categoryId'], where: { businessId: b.id, reversedAt: null, expenseDate: { gte: r.start, lt: r.end } }, _sum: { amount: true } })
  const cats = new Map((await prisma.expenseCategory.findMany({ where: { businessId: b.id } })).map(x => [x.id, x.name]))
  return g.map(x => ({ label: cats.get(x.categoryId) || 'Uncategorised', value: D(x._sum.amount) })).sort((a, z) => z.value - a.value)
}
async function expenses(b, r) {
  const where = { businessId: b.id, reversedAt: null, expenseDate: { gte: r.start, lt: r.end } }
  const [rows, a, groups] = await Promise.all([prisma.expense.findMany({ where, orderBy: { expenseDate: 'asc' }, take: MAX + 1, include: { category: { select: { name: true } } } }), prisma.expense.aggregate({ where, _sum: { amount: true }, _count: true }), expenseGroups(b, r)])
  return done(b, 'Expense report', r, [c('date', 'Date', 'date'), c('description', 'Description'), c('category', 'Category'), c('method', 'Method'), c('amount', money(b, 'Amount'), 'money')],
    rows.slice(0, MAX).map(e => ({ date: e.expenseDate, description: e.description, category: e.category?.name || 'Uncategorised', method: METHOD[e.paymentMethod], amount: e.amount })),
    [S('Expenses', a._count, 'number'), S('Total expenses', D(a._sum.amount))], { truncated: rows.length > MAX, breakdown: { title: 'By category', rows: groups }, note: 'Reversed expenses are excluded.' })
}
async function profitLoss(b, r) {
  const [a, groups] = await Promise.all([prisma.sale.aggregate({ where: { businessId: b.id, status: 'COMPLETED', saleDate: { gte: r.start, lt: r.end } }, _sum: { total: true, taxAmount: true } }), expenseGroups(b, r)])
  const rev = toCents(D(a._sum.total)) - toCents(D(a._sum.taxAmount)), exp = groups.reduce((s, g) => s + toCents(g.value), 0)
  return done(b, 'Estimated profit and loss', r, [c('item', 'Item'), c('amount', money(b, 'Amount'), 'money')],
    [{ item: 'Sales (excluding tax)', amount: fromCents(rev), bold: true }, ...groups.map(g => ({ item: `Expense: ${g.label}`, amount: g.value })), { item: 'Total expenses', amount: fromCents(exp), bold: true }, { item: 'Estimated operational profit', amount: fromCents(rev - exp), bold: true }],
    [S('Sales (excl. tax)', fromCents(rev)), S('Expenses', fromCents(exp)), S('Estimated operational profit', fromCents(rev - exp))],
    { note: `${EST} Cost of goods is not deducted separately; record stock purchases under expenses.` })
}
async function inventory(b) {
  const rows = await prisma.product.findMany({ where: { businessId: b.id, deletedAt: null }, orderBy: { name: 'asc' }, take: MAX + 1 }), list = rows.slice(0, MAX)
  const val = p => p.trackInventory ? Math.round(D(p.stockQty) * toCents(p.costPrice)) : 0
  return done(b, 'Inventory report', null, [c('name', 'Product'), c('sku', 'SKU'), c('category', 'Category'), c('stock', 'In stock', 'number'), c('cost', money(b, 'Cost'), 'money'), c('price', money(b, 'Price'), 'money'), c('value', money(b, 'Stock value'), 'money'), c('status', 'Status')],
    list.map(p => ({ name: p.name, sku: p.sku || '', category: p.category || '', stock: p.trackInventory ? D(p.stockQty) : '', cost: p.costPrice, price: p.sellingPrice, value: p.trackInventory ? fromCents(val(p)) : '',
      status: !p.isActive ? 'Inactive' : !p.trackInventory ? 'Not tracked' : D(p.stockQty) <= D(p.lowStockThreshold) ? 'Low stock' : 'OK' })),
    [S('Products', list.length, 'number'), S('Units in stock', list.reduce((s, p) => s + (p.trackInventory ? D(p.stockQty) : 0), 0), 'number'), S('Estimated inventory value', fromCents(list.reduce((s, p) => s + val(p), 0))), S('Low-stock products', list.filter(p => p.isActive && p.trackInventory && D(p.stockQty) <= D(p.lowStockThreshold)).length, 'number')],
    { truncated: rows.length > MAX, note: 'Current stock snapshot (not limited by date). Value = stock × cost price.' })
}
async function customers(b, r) {
  const g = await prisma.sale.groupBy({ by: ['customerId'], where: { businessId: b.id, status: 'COMPLETED', saleDate: { gte: r.start, lt: r.end } }, _count: true, _sum: { total: true, amountPaid: true } })
  const names = new Map((await prisma.customer.findMany({ where: { businessId: b.id, id: { in: g.map(x => x.customerId).filter(Boolean) } }, select: { id: true, name: true } })).map(x => [x.id, x.name]))
  const rows = g.map(x => ({ customer: x.customerId ? (names.get(x.customerId) || 'Deleted customer') : 'Walk-in / no customer', sales: x._count, total: D(x._sum.total), paid: D(x._sum.amountPaid), balance: bal(D(x._sum.total), D(x._sum.amountPaid)) })).sort((a, z) => z.total - a.total)
  return done(b, 'Customer activity report', r, [c('customer', 'Customer'), c('sales', 'Sales', 'number'), c('total', money(b, 'Total'), 'money'), c('paid', money(b, 'Paid'), 'money'), c('balance', money(b, 'Balance'), 'money')], rows,
    [S('Customers with sales', rows.filter(x => x.customer !== 'Walk-in / no customer').length, 'number'), S('Total sales', fromCents(rows.reduce((s, x) => s + toCents(x.total), 0)))])
}
async function outstanding(b) {
  const now = resolveRange({ range: 'today' }, b.timezone).start
  const rows = await prisma.invoice.findMany({ where: { businessId: b.id, deletedAt: null, status: { in: ['ISSUED', 'PARTIALLY_PAID'] } }, orderBy: [{ dueDate: 'asc' }, { issueDate: 'asc' }], take: MAX + 1, include: { customer: { select: { name: true } } } })
  const list = rows.slice(0, MAX).map(i => { const od = i.dueDate && i.dueDate < now; return { number: i.number, customer: i.customer?.name || '', issued: i.issueDate, due: i.dueDate, total: i.total, paid: i.amountPaid, balance: bal(i.total, i.amountPaid), status: od ? 'Overdue' : i.status === 'PARTIALLY_PAID' ? 'Partially paid' : 'Issued', _od: od } })
  const tot = x => list.reduce((s, i) => s + toCents(x(i)), 0)
  return done(b, 'Outstanding invoices', null, [c('number', 'Invoice'), c('customer', 'Customer'), c('issued', 'Issued', 'date'), c('due', 'Due', 'date'), c('total', money(b, 'Total'), 'money'), c('paid', money(b, 'Paid'), 'money'), c('balance', money(b, 'Balance'), 'money'), c('status', 'Status')],
    list.map(({ _od, ...x }) => x), [S('Open invoices', list.length, 'number'), S('Total outstanding', fromCents(tot(i => i.balance))), S('Of which overdue', fromCents(tot(i => i._od ? i.balance : 0)))], { truncated: rows.length > MAX, note: 'All currently open invoices (not limited by date).' })
}
async function payments(b, r) {
  const where = { businessId: b.id, voidedAt: null, paidAt: { gte: r.start, lt: r.end } }
  const [g, s, i] = await Promise.all([prisma.payment.groupBy({ by: ['method'], where, _count: true, _sum: { amount: true } }), prisma.payment.aggregate({ where: { ...where, saleId: { not: null } }, _sum: { amount: true } }), prisma.payment.aggregate({ where: { ...where, invoiceId: { not: null } }, _sum: { amount: true } })])
  const rows = g.map(x => ({ method: METHOD[x.method], payments: x._count, amount: D(x._sum.amount) })).sort((a, z) => z.amount - a.amount)
  return done(b, 'Payment summary', r, [c('method', 'Method'), c('payments', 'Payments', 'number'), c('amount', money(b, 'Amount'), 'money')], rows,
    [S('Payments received', rows.reduce((n, x) => n + x.payments, 0), 'number'), S('Total received', fromCents(rows.reduce((t, x) => t + toCents(x.amount), 0)))],
    { breakdown: { title: 'By source', rows: [{ label: 'Sales', value: D(s._sum.amount) }, { label: 'Invoices', value: D(i._sum.amount) }] }, note: 'Voided payments (from cancelled sales) are excluded.' })
}
const BUILDERS = { sales, expenses, 'profit-loss': profitLoss, inventory, customers, outstanding, payments }
export const REPORT_TYPES = Object.keys(BUILDERS)
export const NO_RANGE = ['inventory', 'outstanding']
export async function runReport(type, business, range) { return BUILDERS[type](business, range) }
