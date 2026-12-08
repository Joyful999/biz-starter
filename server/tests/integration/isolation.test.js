import { test, before, after } from 'node:test'; import assert from 'node:assert/strict'
import { start, stop, api, newUser, seller, post, get } from './harness.js'
before(start); after(stop)

test('a user without a business cannot use business endpoints', async () => {
  const u = await newUser('nobiz'); for (const p of ['/sales', '/expenses', '/products', '/customers', '/invoices', '/quotations', '/reports/dashboard']) { const r = await get(u, p); assert.equal(r.status, 403, p); assert.equal(r.body.error.code, 'NO_BUSINESS') }
})
test('one business per user (MVP rule)', async () => { const u = await seller('one'); assert.equal((await post(u, '/businesses', { name: 'Second business' })).status, 409) })

test("business B can never read or change business A's records, even with valid IDs", async () => {
  const A = await seller('iso-a'), B = await seller('iso-b')
  const cust = (await post(A, '/customers', { name: 'Alice Secret' })).body.data.customer
  const prod = (await post(A, '/products', { name: 'Widget', costPrice: 5, sellingPrice: 10, stockQty: 10 })).body.data.product
  const sale = (await post(A, '/sales', { items: [{ productId: prod.id, description: 'Widget', quantity: 1, unitPrice: 10 }] })).body.data.sale
  const exp = (await post(A, '/expenses', { description: 'Secret rent', amount: 100 })).body.data.expense
  const inv = (await post(A, '/invoices', { items: [{ description: 'Job', quantity: 1, unitPrice: 50 }], issue: true })).body.data.invoice
  const quo = (await post(A, '/quotations', { items: [{ description: 'Job', quantity: 1, unitPrice: 50 }] })).body.data.quotation
  const probes = [['GET', `/customers/${cust.id}`], ['PATCH', `/customers/${cust.id}`, { name: 'Hacked' }], ['DELETE', `/customers/${cust.id}`], ['GET', `/products/${prod.id}`], ['PATCH', `/products/${prod.id}`, { name: 'Hacked' }], ['DELETE', `/products/${prod.id}`],
    ['POST', `/products/${prod.id}/adjust-stock`, { type: 'IN', quantity: 5, reason: 'attack' }], ['GET', `/sales/${sale.id}`], ['POST', `/sales/${sale.id}/cancel`, { reason: 'attack' }], ['POST', `/sales/${sale.id}/payments`, { amount: 1, method: 'CASH' }],
    ['GET', `/expenses/${exp.id}`], ['PATCH', `/expenses/${exp.id}`, { description: 'Hacked' }], ['DELETE', `/expenses/${exp.id}`, { reason: 'attack' }],
    ['GET', `/invoices/${inv.id}`], ['PUT', `/invoices/${inv.id}`, { items: [{ description: 'x', quantity: 1, unitPrice: 1 }] }], ['POST', `/invoices/${inv.id}/payments`, { amount: 1, method: 'CASH' }], ['POST', `/invoices/${inv.id}/cancel`],
    ['GET', `/quotations/${quo.id}`], ['POST', `/quotations/${quo.id}/status`, { status: 'SENT' }], ['POST', `/quotations/${quo.id}/convert`]]
  for (const [method, path, body] of probes) { const r = await api(path, { method, token: B.token, body }); assert.equal(r.status, 404, `${method} ${path} should be 404 for another business, got ${r.status}`) }
  // A's data is untouched
  assert.equal((await get(A, `/customers/${cust.id}`)).body.data.customer.name, 'Alice Secret'); assert.equal(Number((await get(A, `/products/${prod.id}`)).body.data.product.stockQty), 9)
  // lists never leak
  for (const [p, key] of [['/customers', 'customers'], ['/products', 'products'], ['/sales', 'sales'], ['/expenses', 'expenses'], ['/invoices', 'invoices'], ['/quotations', 'quotations']]) assert.equal((await get(B, p)).body.data[key].length, 0, `${p} leaks`)
  assert.equal((await get(B, '/stock-movements')).body.data.movements.length, 0)
})
test("business B cannot attach A's customer, product or category to its own records", async () => {
  const A = await seller('att-a'), B = await seller('att-b')
  const cust = (await post(A, '/customers', { name: 'Alice' })).body.data.customer, prod = (await post(A, '/products', { name: 'W', sellingPrice: 1, stockQty: 5 })).body.data.product, cat = (await get(A, '/expense-categories')).body.data.categories[0]
  assert.equal((await post(B, '/sales', { customerId: cust.id, items: [{ description: 'x', quantity: 1, unitPrice: 1 }] })).status, 422)
  assert.equal((await post(B, '/sales', { items: [{ productId: prod.id, description: 'x', quantity: 1, unitPrice: 1 }] })).status, 422)
  assert.equal((await post(B, '/expenses', { description: 'x', amount: 1, categoryId: cat.id })).status, 422)
  assert.equal((await post(B, '/invoices', { customerId: cust.id, items: [{ description: 'x', quantity: 1, unitPrice: 1 }] })).status, 422)
  assert.equal(Number((await get(A, `/products/${prod.id}`)).body.data.product.stockQty), 5)
})
test('a businessId in the request body or query is ignored', async () => {
  const A = await seller('inj-a'), B = await seller('inj-b'); await post(A, '/customers', { name: 'Only A' })
  const r = await post(B, '/customers', { name: 'B customer', businessId: A.business.id }); assert.equal(r.status, 201); assert.equal((await get(A, '/customers')).body.data.customers.length, 1)
  assert.equal((await get(B, `/customers?businessId=${A.business.id}`)).body.data.customers.length, 1)
})
