// Integration harness. Requires a dedicated MySQL database (see .env.test.example). NOT runnable without one.
import dotenv from 'dotenv'
dotenv.config({ path: '.env.test', override: true })
const dbName = (() => { try { return new URL((process.env.DATABASE_URL || '').replace(/^mysql:/, 'http:')).pathname } catch { return '' } })()
if (!/test/i.test(dbName)) throw new Error(`Refusing to run integration tests: database name "${dbName}" must contain "test". Set DATABASE_URL in .env.test.`)
process.env.NODE_ENV = 'test'

const { default: app } = await import('../../src/app.js')
const { prisma } = await import('../../src/config/prisma.js')
export { prisma }
let server, base, n = 0
export const start = () => new Promise(r => { server = app.listen(0, '127.0.0.1', () => { base = `http://127.0.0.1:${server.address().port}/api/v1`; r() }) })
export const stop = async () => { await new Promise(r => server.close(r)); await prisma.$disconnect() }
const uid = () => `${Date.now().toString(36)}${(n++).toString(36)}${Math.random().toString(36).slice(2, 6)}`
// Each request gets its own fake client IP (the app trusts one proxy hop) so rate limits never interfere between tests.
const ip = () => `10.${Math.floor(Math.random() * 250)}.${Math.floor(Math.random() * 250)}.${Math.floor(Math.random() * 250)}`

export async function api(path, { method = 'GET', token, body, cookie, ajax = true } = {}) {
  const res = await fetch(base + path, { method, headers: { 'Content-Type': 'application/json', 'X-Forwarded-For': ip(), ...(ajax && { 'X-Requested-With': 'bizstarter' }), ...(token && { Authorization: `Bearer ${token}` }), ...(cookie && { Cookie: cookie }) }, body: body ? JSON.stringify(body) : undefined })
  const text = await res.text(); let json = null; try { json = JSON.parse(text) } catch { /* non-JSON (csv) */ }
  return { status: res.status, body: json, text, headers: res.headers, cookie: (res.headers.getSetCookie?.() || []).map(c => c.split(';')[0]).find(c => c.startsWith('bs_refresh=')) }
}
export const PASSWORD = 'Test1234pass'
export async function newUser(label = 'user') {
  const email = `${label}-${uid()}@example.test`, r = await api('/auth/register', { method: 'POST', body: { name: `Test ${label}`, email, password: PASSWORD } })
  if (r.status !== 201) throw new Error(`register failed: ${r.status} ${r.text}`)
  return { email, id: r.body.data.user.id, token: r.body.data.accessToken, cookie: r.cookie }
}
export async function newBusiness(u, over = {}) {
  const r = await api('/businesses', { method: 'POST', token: u.token, body: { name: `Biz ${uid()}`, country: 'NG', currency: 'NGN', ...over } })
  if (r.status !== 201) throw new Error(`business failed: ${r.status} ${r.text}`)
  return r.body.data.business
}
export const seller = async label => { const u = await newUser(label); u.business = await newBusiness(u); return u }
export const post = (u, path, body) => api(path, { method: 'POST', token: u.token, body })
export const get = (u, path) => api(path, { token: u.token })
export async function makeAdmin(u) { await prisma.user.update({ where: { id: u.id }, data: { role: 'SUPER_ADMIN' } }); return u }   // role is re-read from the DB on every request
