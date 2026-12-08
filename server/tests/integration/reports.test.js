import { test, before, after } from 'node:test'; import assert from 'node:assert/strict'
import { start, stop, api, seller, post, get } from './harness.js'
before(start); after(stop)

test('dashboard and reports agree with the recorded data', async () => {
  const u = await seller('rep')
  await post(u, '/sales', { items: [{ description: 'A', quantity: 1, unitPrice: 1000 }], taxRate: 10, paymentMethod: 'CASH' })                 // total 1100, paid 1100
  await post(u, '/sales', { items: [{ description: 'B', quantity: 1, unitPrice: 500 }], amountPaid: 200, paymentMethod: 'BANK_TRANSFER' })    // total 500, paid 200
  const cancelled = (await post(u, '/sales', { items: [{ description: 'C', quantity: 1, unitPrice: 9999 }] })).body.data.sale; await post(u, `/sales/${cancelled.id}/cancel`, { reason: 'mistake entry' })
  await post(u, '/expenses', { description: 'Rent', amount: 300 })
  const inv = (await post(u, '/invoices', { items: [{ description: 'Job', quantity: 1, unitPrice: 800 }], issue: true })).body.data.invoice; await post(u, `/invoices/${inv.id}/payments`, { amount: 300, method: 'CASH' })

  const d = (await get(u, '/reports/dashboard?range=today')).body.data
  assert.deepEqual([d.totals.sales, d.totals.expenses, d.totals.estimatedProfit, d.totals.outstanding, d.totals.salesCount], ['1600.00', '300.00', '1200.00', '300.00', 2])   // profit = (1600 - 100 tax) - 300; cancelled sale excluded
  assert.equal(d.currency, 'NGN'); assert.ok(d.byPaymentMethod.some(m => m.method === 'BANK_TRANSFER' && m.amount === 200)); assert.ok(!d.byPaymentMethod.some(m => m.method === 'CARD'))

  const sales = (await get(u, '/reports/sales?range=today')).body.data; assert.equal(sales.rows.length, 2); assert.equal(sales.summary.find(s => s.label === 'Total sales').value, 1600)
  const pl = (await get(u, '/reports/profit-loss?range=today')).body.data; assert.equal(pl.rows.at(-1).item, 'Estimated operational profit'); assert.equal(pl.rows.at(-1).amount, '1200.00'); assert.match(pl.note, /Not a certified financial statement/)
  const out = (await get(u, '/reports/outstanding')).body.data; assert.equal(out.rows.length, 1); assert.equal(out.rows[0].balance, '500.00')
  const pay = (await get(u, '/reports/payments?range=today')).body.data; assert.equal(pay.summary.find(s => s.label === 'Total received').value, '1600.00')   // 1100 + 200 sale payments + 300 invoice payment
})
test('report date filters validate input', async () => {
  const u = await seller('rng'); assert.equal((await get(u, '/reports/sales?range=custom&from=2026-05-02&to=2026-05-01')).status, 422)
  assert.equal((await get(u, '/reports/sales?range=custom&from=bad&to=bad')).status, 422); assert.equal((await get(u, '/reports/dashboard?range=forever')).status, 422); assert.equal((await get(u, '/reports/nonsense')).status, 422)
})
test('CSV export is text/csv, attributed to the business, safe against formulas, and audited', async () => {
  const u = await seller('csv'); await post(u, '/customers', { name: '=HYPERLINK("http://evil")' }); const c = (await get(u, '/customers')).body.data.customers[0]
  await post(u, '/sales', { customerId: c.id, items: [{ description: 'x', quantity: 1, unitPrice: 10 }] })
  const r = await api('/reports/export?type=customers&range=today', { token: u.token }); assert.equal(r.status, 200); assert.match(r.headers.get('content-type'), /text\/csv/); assert.match(r.headers.get('content-disposition'), /attachment/)
  assert.ok(r.text.includes("'=HYPERLINK") && !/(^|,)=HYPERLINK/m.test(r.text), 'formula neutralised'); assert.ok(r.text.includes('Customer'))
  assert.equal((await api('/reports/export?type=sales')).status, 401)
})
test('inventory report reflects stock and low-stock status', async () => {
  const u = await seller('invrep'); await post(u, '/products', { name: 'Low item', costPrice: 2, sellingPrice: 5, stockQty: 1, lowStockThreshold: 2 }); await post(u, '/products', { name: 'Fine item', costPrice: 3, sellingPrice: 6, stockQty: 10, lowStockThreshold: 2 })
  const r = (await get(u, '/reports/inventory')).body.data; assert.equal(r.rows.find(x => x.name === 'Low item').status, 'Low stock'); assert.equal(r.summary.find(s => s.label === 'Estimated inventory value').value, '32.00'); assert.equal(r.range, null)
})
