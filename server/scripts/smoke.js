// `npm run smoke`: end-to-end check of the whole stack through the SAME path the browser uses
// (Vite dev server -> /api proxy -> Express -> MySQL). Creates one throw-away account; deletes nothing.
try { await import('dotenv/config') } catch { /* optional */ }
const CANDIDATES = process.env.BASE ? [process.env.BASE] : ['http://127.0.0.1:5173/api/v1', `http://127.0.0.1:${process.env.PORT || 4000}/api/v1`]
let base, passed = 0, failed = 0, skipped = 0, stopped = false
const s = {}, expect = (c, m) => { if (!c) throw new Error(m) }, num = v => Number(v)
async function call(path, { method = 'GET', token, body, cookie } = {}) {
  const res = await fetch(base + path, { method, signal: AbortSignal.timeout(15000), headers: { 'Content-Type': 'application/json', 'X-Requested-With': 'bizstarter', ...(token && { Authorization: `Bearer ${token}` }), ...(cookie && { Cookie: cookie }) }, body: body ? JSON.stringify(body) : undefined })
  const text = await res.text(); let json = null; try { json = JSON.parse(text) } catch { /* csv/html */ }
  const set = (res.headers.getSetCookie?.() || [res.headers.get('set-cookie') || '']).map(c => c.split(';')[0]).find(c => c.startsWith('bs_refresh='))
  return { status: res.status, body: json, text, cookie: set, type: res.headers.get('content-type') || '' }
}
const post = (path, token, body) => call(path, { method: 'POST', token, body })
async function step(name, fn, critical = false) {
  if (stopped) { skipped++; console.log(`  - ${name} (skipped)`); return }
  try { await fn(); passed++; console.log(`  ✔ ${name}`) } catch (e) { failed++; console.log(`  ✘ ${name}\n      ${e.message}`); if (critical) stopped = true }
}
console.log('BizStarter smoke test\n')
for (const c of CANDIDATES) { try { const r = await fetch(c + '/health', { signal: AbortSignal.timeout(4000) }); if (r.ok) { base = c; break } } catch { /* try next */ } }
if (!base) { console.log('  ✘ The API is not reachable at:\n    ' + CANDIDATES.join('\n    ') + '\n\n  Start it with `npm run dev` in server/ (and `npm run dev` in client/), and make sure XAMPP MySQL is running.\n  `npm run doctor` explains what is wrong.'); process.exit(1) }
console.log(`  using ${base}${base.includes(':5173') ? '  (through the frontend proxy, like the browser)' : '  (direct to the API; the frontend dev server is not answering on :5173)'}\n`)

await step('API health', async () => { const r = await call('/health'); expect(r.status === 200 && r.body?.data?.status === 'ok', `status ${r.status}`) }, true)
if (base.includes(':5173')) await step('frontend serves the app', async () => { const r = await fetch('http://127.0.0.1:5173/'); const t = await r.text(); expect(r.ok && t.includes('id="root"'), 'index page not served') })
const email = `smoke-${Date.now()}@example.test`
await step('register (writes to MySQL)', async () => { const r = await call('/auth/register', { method: 'POST', body: { name: 'Smoke Test', email, password: 'Smoke1234pass' } }); expect(r.status === 201, `${r.status} ${r.text.slice(0, 200)}`); s.token = r.body.data.accessToken; s.cookie = r.cookie; expect(s.cookie, 'no refresh cookie set') }, true)
await step('session refresh rotates the cookie', async () => { const r = await call('/auth/refresh', { method: 'POST', cookie: s.cookie }); expect(r.status === 200 && r.cookie && r.cookie !== s.cookie, `status ${r.status}`); s.token = r.body.data.accessToken; s.cookie = r.cookie })
await step('no business yet -> /auth/me returns null business', async () => { const r = await call('/auth/me', { token: s.token }); expect(r.status === 200 && r.body.data.business === null, `status ${r.status}`) })
await step('onboarding creates the business', async () => { const r = await post('/businesses', s.token, { name: 'Smoke Store', country: 'NG', currency: 'NGN', taxName: 'VAT', taxRate: 7.5 }); expect(r.status === 201, `${r.status} ${r.text.slice(0, 200)}`); expect(r.body.data.business.timezone === 'Africa/Lagos', 'timezone not set') }, true)
await step('product with opening stock', async () => { const r = await post('/products', s.token, { name: 'Smoke Widget', costPrice: 60, sellingPrice: 100, stockQty: 5, lowStockThreshold: 1 }); expect(r.status === 201, `${r.status} ${r.text.slice(0, 200)}`); s.product = r.body.data.product })
await step('customer', async () => { const r = await post('/customers', s.token, { name: 'Smoke Customer', phone: '0800000000' }); expect(r.status === 201, `${r.status}`); s.customer = r.body.data.customer })
await step('sale: 2 units, part-paid, deducts stock', async () => {
  const r = await post('/sales', s.token, { customerId: s.customer.id, amountPaid: 120, paymentMethod: 'CASH', items: [{ productId: s.product.id, description: 'Smoke Widget', quantity: 2, unitPrice: 100 }] }); expect(r.status === 201, `${r.status} ${r.text.slice(0, 300)}`); s.sale = r.body.data.sale
  expect(num(s.sale.total) === 200 && num(s.sale.amountPaid) === 120, `totals ${s.sale.total}/${s.sale.amountPaid}`)
  const p = await call(`/products/${s.product.id}`, { token: s.token }); expect(num(p.body.data.product.stockQty) === 3, `stock is ${p.body.data.product.stockQty}, expected 3`) })
await step('overselling is refused (409)', async () => { const r = await post('/sales', s.token, { items: [{ productId: s.product.id, description: 'x', quantity: 99, unitPrice: 1 }] }); expect(r.status === 409, `status ${r.status}`) })
await step('cancelling a sale restores stock', async () => {
  const a = await post('/sales', s.token, { items: [{ productId: s.product.id, description: 'Smoke Widget', quantity: 1, unitPrice: 100 }] }); expect(a.status === 201, `${a.status}`)
  const c = await post(`/sales/${a.body.data.sale.id}/cancel`, s.token, { reason: 'smoke test' }); expect(c.status === 200, `${c.status}`)
  const p = await call(`/products/${s.product.id}`, { token: s.token }); expect(num(p.body.data.product.stockQty) === 3, `stock is ${p.body.data.product.stockQty}, expected 3`) })
await step('expense', async () => { const r = await post('/expenses', s.token, { description: 'Smoke rent', amount: 50 }); expect(r.status === 201, `${r.status} ${r.text.slice(0, 200)}`) })
await step('invoice: issue, partial payment -> PARTIALLY_PAID', async () => {
  const r = await post('/invoices', s.token, { customerId: s.customer.id, issue: true, items: [{ description: 'Smoke job', quantity: 1, unitPrice: 1000 }] }); expect(r.status === 201, `${r.status} ${r.text.slice(0, 300)}`)
  const p = await post(`/invoices/${r.body.data.invoice.id}/payments`, s.token, { amount: 400, method: 'BANK_TRANSFER' }); expect(p.body?.data?.invoice?.status === 'PARTIALLY_PAID' && p.body.data.invoice.balance === '600.00', `status ${p.status} ${p.text.slice(0, 200)}`) })
await step('quotation: send, accept, convert to invoice', async () => {
  const q = await post('/quotations', s.token, { items: [{ description: 'Smoke quote', quantity: 1, unitPrice: 300 }] }); expect(q.status === 201, `${q.status} ${q.text.slice(0, 200)}`); const id = q.body.data.quotation.id
  expect((await post(`/quotations/${id}/status`, s.token, { status: 'SENT' })).status === 200, 'send failed'); expect((await post(`/quotations/${id}/status`, s.token, { status: 'ACCEPTED' })).status === 200, 'accept failed')
  expect((await post(`/quotations/${id}/convert`, s.token)).status === 201, 'convert failed'); expect((await post(`/quotations/${id}/convert`, s.token)).status === 409, 'second convert should be refused') })
await step('dashboard totals are correct (sales 200, expenses 50, profit 150, outstanding 80)', async () => {
  const r = await call('/reports/dashboard?range=today', { token: s.token }); expect(r.status === 200, `status ${r.status} ${r.text.slice(0, 300)}`); const t = r.body.data.totals
  expect(t.sales === '200.00' && t.expenses === '50.00' && t.estimatedProfit === '150.00' && t.outstanding === '80.00', `got ${JSON.stringify(t)}`) })
for (const type of ['sales', 'expenses', 'profit-loss', 'inventory', 'customers', 'outstanding', 'payments'])
  await step(`report: ${type}`, async () => { const r = await call(`/reports/${type}?range=today`, { token: s.token }); expect(r.status === 200 && Array.isArray(r.body?.data?.rows), `status ${r.status} ${r.text.slice(0, 200)}`) })
await step('CSV export', async () => { const r = await call('/reports/export?type=sales&range=today', { token: s.token }); expect(r.status === 200 && r.type.includes('text/csv') && r.text.includes('RCT-'), `status ${r.status}, type ${r.type}`) })
await step('notifications endpoint', async () => { const r = await call('/notifications', { token: s.token }); expect(r.status === 200, `status ${r.status}`) })
await step('public endpoints (tools, posts, analytics)', async () => { expect((await call('/public/tools')).status === 200, 'tools'); expect((await call('/public/posts')).status === 200, 'posts'); expect((await post('/analytics/tool-event', null, { tool: 'profit-calculator', event: 'view' })).status === 202, 'analytics') })
await step('a normal user is blocked from admin (403)', async () => { expect((await call('/admin/dashboard', { token: s.token })).status === 403, 'admin endpoint was not blocked!') })
await step('requests without a token are rejected (401)', async () => { expect((await call('/sales')).status === 401, 'unauthenticated sales list was not rejected!') })
if (process.env.ADMIN_EMAIL && process.env.ADMIN_PASSWORD) await step('super admin login and admin dashboard', async () => {
  const l = await call('/auth/login', { method: 'POST', body: { email: process.env.ADMIN_EMAIL, password: process.env.ADMIN_PASSWORD } }); expect(l.status === 200 && l.body.data.user.role === 'SUPER_ADMIN', `login ${l.status}: run "npm run seed" to create the admin`)
  const d = await call('/admin/dashboard', { token: l.body.data.accessToken }); expect(d.status === 200 && d.body.data.users >= 1, `status ${d.status}`) })
else console.log('  - admin check skipped (set ADMIN_EMAIL/ADMIN_PASSWORD and run npm run seed)')
await step('logout revokes the session', async () => { expect((await call('/auth/logout', { method: 'POST', cookie: s.cookie })).status === 200, 'logout'); expect((await call('/auth/refresh', { method: 'POST', cookie: s.cookie })).status === 401, 'refresh still worked after logout') })
console.log(`\n${failed ? '✘' : '✔'} ${passed} passed, ${failed} failed${skipped ? `, ${skipped} skipped` : ''}`)
if (failed) console.log('Send me the first ✘ message above and I will fix it.'); process.exit(failed ? 1 : 0)
