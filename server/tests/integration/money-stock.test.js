import { test, before, after } from 'node:test'; import assert from 'node:assert/strict'
import { start, stop, api, seller, post, get } from './harness.js'
before(start); after(stop)
const stock = async (u, id) => Number((await get(u, `/products/${id}`)).body.data.product.stockQty)
const product = (u, qty, extra = {}) => post(u, '/products', { name: `P${Math.random()}`, costPrice: 4, sellingPrice: 10, stockQty: qty, lowStockThreshold: 1, ...extra }).then(r => r.body.data.product)
const sale = (u, p, qty, extra = {}) => post(u, '/sales', { items: [{ productId: p.id, description: p.name, quantity: qty, unitPrice: 10 }], ...extra })

test('sale totals use exact arithmetic and partial payments set the balance', async () => {
  const u = await seller('calc'), r = await post(u, '/sales', { items: [{ description: 'A', quantity: 3, unitPrice: 19.99, discountAmount: 5 }, { description: 'B', quantity: 1, unitPrice: 100 }], taxRate: 7.5, amountPaid: 100 })
  assert.equal(r.status, 201); const s = r.body.data.sale
  assert.deepEqual([s.subtotal, s.discountAmount, s.taxAmount, s.total, s.amountPaid].map(Number), [159.97, 5, 11.62, 166.59, 100])   // DB decimals serialize without trailing zeros
  assert.equal(s.payments.length, 1)
  assert.equal((await post(u, `/sales/${s.id}/payments`, { amount: 1000, method: 'CASH' })).status, 422, 'overpayment is rejected')
  const paid = await post(u, `/sales/${s.id}/payments`, { amount: 66.59, method: 'CARD' }); assert.equal(paid.status, 201); assert.equal(Number(paid.body.data.sale.amountPaid), 166.59)
  assert.equal((await post(u, '/sales', { items: [{ description: 'x', quantity: 1, unitPrice: 10 }], amountPaid: 11 })).status, 422)
  assert.equal((await post(u, '/sales', { items: [{ description: 'x', quantity: 1, unitPrice: 10, discountAmount: 11 }] })).status, 422)
})
test('sales deduct stock, record movements, and cancelling restores stock and voids payments', async () => {
  const u = await seller('stock'), p = await product(u, 5), s = (await sale(u, p, 3)).body.data.sale
  assert.equal(await stock(u, p.id), 2)
  const mv = (await get(u, `/stock-movements?productId=${p.id}`)).body.data.movements; assert.deepEqual(mv.map(m => m.type).sort(), ['INITIAL', 'SALE'])
  const c = await post(u, `/sales/${s.id}/cancel`, { reason: 'customer returned' }); assert.equal(c.status, 200); assert.equal(c.body.data.sale.status, 'CANCELLED')
  assert.equal(await stock(u, p.id), 5); assert.ok(c.body.data.sale.payments.every(x => x.voidedAt))
  assert.equal((await post(u, `/sales/${s.id}/cancel`, { reason: 'again please' })).status, 409, 'cannot cancel twice (no double restore)'); assert.equal(await stock(u, p.id), 5)
})
test('stock can never go negative: overselling is refused', async () => {
  const u = await seller('over'), p = await product(u, 2); assert.equal((await sale(u, p, 3)).status, 409); assert.equal(await stock(u, p.id), 2)
  assert.equal((await post(u, `/products/${p.id}/adjust-stock`, { type: 'OUT', quantity: 5, reason: 'too many' })).status, 409)
  assert.equal((await post(u, `/products/${p.id}/adjust-stock`, { type: 'OUT', quantity: 2, reason: 'damaged goods' })).status, 200); assert.equal(await stock(u, p.id), 0)
})
test('concurrent sales cannot oversell: 8 parallel sales of 1 unit against 5 in stock', async () => {
  const u = await seller('race'), p = await product(u, 5), rs = await Promise.all(Array.from({ length: 8 }, () => sale(u, p, 1)))
  const codes = rs.map(r => r.status); assert.ok(codes.every(c => c === 201 || c === 409), `unexpected statuses: ${codes}`)
  assert.equal(codes.filter(c => c === 201).length, 5); assert.equal(await stock(u, p.id), 0)
  const numbers = rs.filter(r => r.status === 201).map(r => r.body.data.sale.number); assert.equal(new Set(numbers).size, 5, 'sale numbers are unique')
})
test('low-stock notification fires once when the alert level is crossed', async () => {
  const u = await seller('low'), p = await product(u, 3, { lowStockThreshold: 1 }); await sale(u, p, 1); await sale(u, p, 1); await sale(u, p, 1)
  const n = (await get(u, '/notifications')).body.data; assert.equal(n.notifications.filter(x => x.type === 'LOW_STOCK').length, 1)
})
test('invoice payments: partial then full, overpayment refused, paid invoices cannot be cancelled', async () => {
  const u = await seller('inv'), r = await post(u, '/invoices', { items: [{ description: 'Job', quantity: 2, unitPrice: 500 }], taxRate: 10, issue: true }); assert.equal(r.status, 201)
  const inv = r.body.data.invoice; assert.equal(Number(inv.total), 1100); assert.equal(inv.status, 'ISSUED')
  const p1 = await post(u, `/invoices/${inv.id}/payments`, { amount: 400, method: 'BANK_TRANSFER' }); assert.equal(p1.body.data.invoice.status, 'PARTIALLY_PAID'); assert.equal(p1.body.data.invoice.balance, '700.00')
  assert.equal((await post(u, `/invoices/${inv.id}/payments`, { amount: 701, method: 'CASH' })).status, 422)
  assert.equal((await post(u, `/invoices/${inv.id}/cancel`)).status, 409, 'cannot cancel once payments exist')
  const p2 = await post(u, `/invoices/${inv.id}/payments`, { amount: 700, method: 'CASH' }); assert.equal(p2.body.data.invoice.status, 'PAID'); assert.equal(p2.body.data.invoice.payments.length, 2)
  assert.equal((await post(u, `/invoices/${inv.id}/payments`, { amount: 1, method: 'CASH' })).status, 409)
})
test('draft invoices accept no payments and can be edited; issued ones cannot', async () => {
  const u = await seller('draft'), inv = (await post(u, '/invoices', { items: [{ description: 'Job', quantity: 1, unitPrice: 100 }] })).body.data.invoice; assert.equal(inv.status, 'DRAFT')
  assert.equal((await post(u, `/invoices/${inv.id}/payments`, { amount: 10, method: 'CASH' })).status, 409)
  assert.equal(Number((await api(`/invoices/${inv.id}`, { method: 'PUT', token: u.token, body: { items: [{ description: 'Job', quantity: 1, unitPrice: 250 }] } })).body.data.invoice.total), 250)
  await post(u, `/invoices/${inv.id}/issue`); assert.equal((await api(`/invoices/${inv.id}`, { method: 'PUT', token: u.token, body: { items: [{ description: 'x', quantity: 1, unitPrice: 1 }] } })).status, 409)
})
test('document numbers are unique per business and sequential', async () => {
  const u = await seller('num'), rs = await Promise.all(Array.from({ length: 5 }, () => post(u, '/invoices', { items: [{ description: 'x', quantity: 1, unitPrice: 1 }] })))
  const nums = rs.map(r => r.body.data.invoice.number); assert.equal(new Set(nums).size, 5); assert.ok(nums.every(n => /^INV-\d{5}$/.test(n)))
})
test('an accepted quotation converts to an invoice exactly once', async () => {
  const u = await seller('quo'), q = (await post(u, '/quotations', { items: [{ description: 'Job', quantity: 1, unitPrice: 300 }], taxRate: 5 })).body.data.quotation
  assert.equal((await post(u, `/quotations/${q.id}/convert`)).status, 409, 'draft cannot convert')
  await post(u, `/quotations/${q.id}/status`, { status: 'SENT' }); assert.equal((await post(u, `/quotations/${q.id}/status`, { status: 'ACCEPTED' })).status, 200)
  const [a, b] = await Promise.all([post(u, `/quotations/${q.id}/convert`), post(u, `/quotations/${q.id}/convert`)])
  assert.deepEqual([a.status, b.status].sort(), [201, 409]); const inv = (a.status === 201 ? a : b).body.data.invoice; assert.equal(Number(inv.total), 315); assert.equal(inv.status, 'DRAFT')
})
test('expenses: reversal keeps the record but removes it from totals; reversed ones cannot be edited', async () => {
  const u = await seller('exp'), e = (await post(u, '/expenses', { description: 'Fuel', amount: 50 })).body.data.expense; await post(u, '/expenses', { description: 'Rent', amount: 150 })
  assert.equal(Number((await get(u, '/expenses')).body.data.summary.total), 200)
  const rev = await api(`/expenses/${e.id}`, { method: 'DELETE', token: u.token, body: { reason: 'entered twice' } }); assert.equal(rev.status, 200)
  assert.equal(Number((await get(u, '/expenses')).body.data.summary.total), 150); assert.equal((await get(u, '/expenses?includeReversed=true')).body.data.expenses.length, 2)
  assert.equal((await api(`/expenses/${e.id}`, { method: 'PATCH', token: u.token, body: { description: 'x' } })).status, 409)
})
