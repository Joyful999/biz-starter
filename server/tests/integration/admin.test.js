import { test, before, after } from 'node:test'; import assert from 'node:assert/strict'
import { start, stop, api, newUser, seller, makeAdmin, get, prisma } from './harness.js'
before(start); after(stop)
const GETS = ['/admin/dashboard', '/admin/users', '/admin/businesses', '/admin/tools', '/admin/subscriptions', '/admin/content', '/admin/activity', '/admin/settings']

test('unauthenticated requests to admin endpoints get 401', async () => { for (const p of GETS) assert.equal((await api(p)).status, 401, p) })
test('ordinary users and business owners get 403 on every admin endpoint', async () => {
  const u = await seller('plain')
  for (const p of GETS) assert.equal((await get(u, p)).status, 403, p)
  assert.equal((await api('/admin/users/someone/status', { method: 'PATCH', token: u.token, body: { status: 'SUSPENDED' } })).status, 403)
  assert.equal((await api('/admin/content', { method: 'POST', token: u.token, body: { title: 'Hack', slug: 'hack', body: 'hack hack hack hack' } })).status, 403)
  assert.equal((await api('/admin/tools/profit-calculator', { method: 'PATCH', token: u.token, body: { isPublished: false } })).status, 403)
})
test('a super admin can read the admin endpoints', async () => { const a = await makeAdmin(await newUser('adm')); for (const p of GETS) assert.equal((await get(a, p)).status, 200, p) })
test('admin cannot suspend themselves or another admin', async () => {
  const a = await makeAdmin(await newUser('adm1')), b = await makeAdmin(await newUser('adm2'))
  assert.equal((await api(`/admin/users/${a.id}/status`, { method: 'PATCH', token: a.token, body: { status: 'SUSPENDED' } })).status, 409)
  assert.equal((await api(`/admin/users/${b.id}/status`, { method: 'PATCH', token: a.token, body: { status: 'SUSPENDED' } })).status, 403)
})
test('admins can send personalized dashboard messages to one user or all active users', async () => {
  const admin = await makeAdmin(await newUser('msgadmin')), first = await seller('msgfirst'), second = await seller('msgsecond')
  const individual = await post(admin, '/admin/messages', {
    recipient: first.id, email: false, notification: true,
    notificationTitle: 'Hello {{name}}', notificationBody: 'This message is for {{email}}.',
  })
  assert.equal(individual.status, 200)
  assert.equal(individual.body.data.notificationSent, 1)
  const firstNotifications = (await get(first, '/notifications')).body.data.notifications
  assert.ok(firstNotifications.some(n => n.title === 'Hello Test msgfirst' && n.body === `This message is for ${first.email}.`))
  assert.equal((await get(second, '/notifications')).body.data.notifications.some(n => n.title === `Hello Test msgfirst`), false)

  const suspended = await newUser('msgsuspended')
  await prisma.user.update({ where: { id: suspended.id }, data: { status: 'SUSPENDED' } })
  const broadcast = await post(admin, '/admin/messages', {
    recipient: 'all', email: false, notification: true,
    notificationTitle: 'Platform update', notificationBody: 'Hello {{name}}.',
  })
  assert.equal(broadcast.status, 200)
  assert.ok((await get(first, '/notifications')).body.data.notifications.some(n => n.title === 'Platform update' && n.body === 'Hello Test msgfirst.'))
  assert.ok((await get(second, '/notifications')).body.data.notifications.some(n => n.title === 'Platform update' && n.body === 'Hello Test msgsecond.'))
  assert.equal(await prisma.notification.count({ where: { userId: suspended.id, title: 'Platform update' } }), 0)
  assert.equal(await prisma.notification.count({ where: { userId: admin.id, title: 'Platform update' } }), 0)
})
test('only super admins can send admin messages', async () => {
  const user = await seller('msgdenied')
  assert.equal((await post(user, '/admin/messages', {
    recipient: 'all', email: false, notification: true,
    notificationTitle: 'No', notificationBody: 'No',
  })).status, 403)
})
test('admin activity overview reports account, business records, receipts, and signed-in tool usage', async () => {
  const admin = await makeAdmin(await newUser('activityadmin')), user = await seller('activityuser')
  await prisma.auditLog.createMany({ data: [
    { userId: user.id, businessId: user.business.id, action: 'invoice.create', entity: 'Invoice', entityId: 'activity-invoice-1' },
    { userId: user.id, businessId: user.business.id, action: 'quotation.convert', entity: 'Quotation', entityId: 'activity-quotation-1' },
    { userId: user.id, businessId: user.business.id, action: 'sale.create', entity: 'Sale', entityId: 'activity-sale-1' },
    { userId: user.id, businessId: user.business.id, action: 'expense.create', entity: 'Expense', entityId: 'activity-expense-1' },
  ] })
  for (const event of [{ tool: 'profit-calculator', event: 'view' }, { tool: 'profit-calculator', event: 'view' }, { tool: 'profit-calculator', event: 'download' }, { tool: 'receipt-generator', event: 'download' }]) {
    assert.equal((await post(user, '/analytics/tool-event', event)).status, 202)
  }
  const response = await get(admin, `/admin/users/${user.id}/activity`)
  assert.equal(response.status, 200)
  assert.equal(response.body.data.user.status, 'ACTIVE')
  assert.ok(response.body.data.user.createdAt)
  assert.ok(response.body.data.user.lastActiveAt)
  assert.equal(response.body.data.activity.invoicesGenerated, 2)
  assert.equal(response.body.data.activity.receiptsGenerated, 1)
  assert.equal(response.body.data.activity.salesCreated, 1)
  assert.equal(response.body.data.activity.expensesCreated, 1)
  assert.equal(response.body.data.businesses[0].activity.invoicesGenerated, 2)
  assert.deepEqual(response.body.data.toolsUsed.map(t => [t.tool, t.views, t.downloads]), [
    ['profit-calculator', 2, 1], ['receipt-generator', 0, 1],
  ])
  assert.equal((await get(user, `/admin/users/${user.id}/activity`)).status, 403)
})
test('admin actions are audited, and admin business list exposes no contact details', async () => {
  const a = await makeAdmin(await newUser('adm3')), u = await seller('aud')
  await api(`/admin/users/${u.id}/status`, { method: 'PATCH', token: a.token, body: { status: 'SUSPENDED' } })
  const log = await get(a, '/admin/activity?action=admin.user.suspend'); assert.ok(log.body.data.logs.some(l => l.entityId === u.id))
  const biz = (await get(a, `/admin/businesses?q=${encodeURIComponent(u.business.name)}`)).body.data.businesses[0]; assert.ok(biz); assert.ok(!('phone' in biz) && !('address' in biz) && !('email' in biz))
})
test('unpublishing a tool is reflected on the public endpoint and is reversible', async () => {
  const a = await makeAdmin(await newUser('adm4'))
  assert.equal((await api('/admin/tools/vat-calculator', { method: 'PATCH', token: a.token, body: { isPublished: false } })).status, 200)
  assert.ok((await api('/public/tools')).body.data.unpublished.includes('vat-calculator'))
  await api('/admin/tools/vat-calculator', { method: 'PATCH', token: a.token, body: { isPublished: true } }); assert.ok(!(await api('/public/tools')).body.data.unpublished.includes('vat-calculator'))
  assert.equal((await api('/admin/tools/not-a-tool', { method: 'PATCH', token: a.token, body: { isPublished: false } })).status, 404)
})
test('only published posts are public', async () => {
  const a = await makeAdmin(await newUser('adm5')), slug = `draft-${Date.now()}`
  const c = await api('/admin/content', { method: 'POST', token: a.token, body: { title: 'A draft post', slug, body: 'This is the draft body text.', isPublished: false } }); assert.equal(c.status, 201)
  assert.equal((await api(`/public/posts/${slug}`)).status, 404)
  await api(`/admin/content/${c.body.data.post.id}`, { method: 'PATCH', token: a.token, body: { isPublished: true } }); assert.equal((await api(`/public/posts/${slug}`)).status, 200)
})
