import { test, before, after } from 'node:test'; import assert from 'node:assert/strict'
import { start, stop, api, newUser, makeAdmin, PASSWORD } from './harness.js'
before(start); after(stop)

test('register validates password strength and rejects duplicates', async () => {
  const email = `dup-${Date.now()}@example.test`
  assert.equal((await api('/auth/register', { method: 'POST', body: { name: 'A B', email, password: 'short' } })).status, 422)
  const ok = await api('/auth/register', { method: 'POST', body: { name: 'A B', email, password: PASSWORD } }); assert.equal(ok.status, 201)
  assert.ok(ok.body.data.accessToken); assert.ok(ok.cookie, 'refresh cookie is set')
  assert.equal((await api('/auth/register', { method: 'POST', body: { name: 'A B', email, password: PASSWORD } })).status, 409)
})
test('refresh cookie is HttpOnly and the response never contains the refresh token or password hash', async () => {
  const r = await api('/auth/register', { method: 'POST', body: { name: 'C D', email: `c-${Date.now()}@example.test`, password: PASSWORD } })
  assert.ok((r.headers.getSetCookie() || []).some(c => /HttpOnly/i.test(c) && c.startsWith('bs_refresh=')))
  assert.ok(!/refreshToken|passwordHash/.test(r.text))
})
test('login errors are identical for wrong password and unknown email', async () => {
  const u = await newUser('login')
  const a = await api('/auth/login', { method: 'POST', body: { email: u.email, password: 'Wrong1234pass' } }), b = await api('/auth/login', { method: 'POST', body: { email: `nobody-${Date.now()}@example.test`, password: 'Wrong1234pass' } })
  assert.equal(a.status, 401); assert.equal(b.status, 401); assert.equal(a.body.error.message, b.body.error.message)
})
test('auth routes require the CSRF header', async () => {
  assert.equal((await api('/auth/login', { method: 'POST', ajax: false, body: { email: 'x@example.test', password: 'whatever1' } })).status, 403)
  assert.equal((await api('/auth/refresh', { method: 'POST', ajax: false })).status, 403)
})
test('refresh rotates tokens and replaying an old token revokes the whole family', async () => {
  const u = await newUser('rotate'), first = await api('/auth/refresh', { method: 'POST', cookie: u.cookie })
  assert.equal(first.status, 200); assert.notEqual(first.cookie, u.cookie)
  const replay = await api('/auth/refresh', { method: 'POST', cookie: u.cookie }); assert.equal(replay.status, 401)
  assert.equal((await api('/auth/refresh', { method: 'POST', cookie: first.cookie })).status, 401, 'the newer token in the family is revoked too')
})
test('logout revokes the refresh token', async () => {
  const u = await newUser('logout'); assert.equal((await api('/auth/logout', { method: 'POST', cookie: u.cookie })).status, 200)
  assert.equal((await api('/auth/refresh', { method: 'POST', cookie: u.cookie })).status, 401)
})
test('/auth/me requires a valid token', async () => {
  assert.equal((await api('/auth/me')).status, 401); assert.equal((await api('/auth/me', { token: 'garbage' })).status, 401)
  const u = await newUser('me'); const r = await api('/auth/me', { token: u.token }); assert.equal(r.status, 200); assert.equal(r.body.data.business, null)
})
test('forgot-password answers the same for unknown emails', async () => {
  const u = await newUser('forgot'), a = await api('/auth/forgot-password', { method: 'POST', body: { email: u.email } }), b = await api('/auth/forgot-password', { method: 'POST', body: { email: `no-${Date.now()}@example.test` } })
  assert.equal(a.status, 200); assert.equal(b.status, 200); assert.equal(a.text, b.text)
})
test('reset-password rejects bad tokens', async () => assert.equal((await api('/auth/reset-password', { method: 'POST', body: { token: 'x'.repeat(40), password: PASSWORD } })).status, 400))
test('a suspended user is locked out immediately, even with a valid token', async () => {
  const admin = await makeAdmin(await newUser('admin')), u = await newUser('victim')
  assert.equal((await api(`/admin/users/${u.id}/status`, { method: 'PATCH', token: admin.token, body: { status: 'SUSPENDED' } })).status, 200)
  assert.equal((await api('/auth/me', { token: u.token })).status, 403)
  assert.equal((await api('/auth/login', { method: 'POST', body: { email: u.email, password: PASSWORD } })).status, 403)
  assert.equal((await api('/auth/refresh', { method: 'POST', cookie: u.cookie })).status, 401)
})
