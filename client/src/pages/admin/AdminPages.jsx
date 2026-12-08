import { useState } from 'react'
import { useForm } from 'react-hook-form'; import { zodResolver } from '@hookform/resolvers/zod'; import { z } from 'zod'
import { Plus, Pencil, ArrowUpRight, Users, Building2, Sparkles, Eye, Clock, Mail, Bell, Send, X, Activity } from 'lucide-react'
import { useFetch } from '../../hooks/useFetch.js'; import { api, apiError } from '../../services/api.js'
import { PageHeader, Empty, Loading, ErrorBox, Badge, Pager, Table, Stat } from '../../components/common/ui.jsx'
import { TextField, SelectField, Alert } from '../../components/forms/Field.jsx'
import { Link, useParams, useSearchParams } from 'react-router-dom'
const when = d => d ? new Date(d).toLocaleString() : 'Never'
const Gate = ({ f, children }) => f.loading ? <Loading/> : f.error ? <ErrorBox message={f.error} onRetry={f.reload}/> : children(f.data)
const Search = ({ placeholder, onApply, children }) => { const [q, setQ] = useState(''); return <form className="card mb-4 flex flex-wrap gap-3" onSubmit={e => { e.preventDefault(); onApply(q) }}><input className="input flex-1" placeholder={placeholder} aria-label={placeholder} value={q} onChange={e => setQ(e.target.value)}/>{children}<button className="btn-primary">Search</button></form> }

export function AdminDashboard() {
  const f = useFetch('/admin/dashboard')
  const metrics = [
    { label: 'Registered users', value: 'users', icon: Users, tone: 'bg-sky-50 text-sky-700', hint: 'Platform accounts' },
    { label: 'Business accounts', value: 'businesses', icon: Building2, tone: 'bg-emerald-50 text-emerald-700', hint: 'Businesses onboarded' },
    { label: 'New registrations', value: 'last7Days', icon: Sparkles, tone: 'bg-amber-50 text-amber-700', hint: d => `${d.newRegistrations.last30Days} in the last 30 days` },
    { label: 'Active users', value: 'activeUsers30Days', icon: Eye, tone: 'bg-violet-50 text-violet-700', hint: 'Logged in within 30 days' },
  ]
  return <div><Gate f={f}>{d => <>
    <header className="motion-rise relative mb-7 isolate overflow-hidden rounded-[1.75rem] bg-gradient-to-br from-navy via-[#163956] to-[#1d4c68] p-6 text-white shadow-[0_20px_60px_rgba(16,36,58,0.16)] md:p-9">
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 overflow-hidden"><div className="motion-pulse absolute -right-20 -top-28 h-72 w-72 rounded-full bg-gold/15 blur-3xl"/><div className="motion-drift-slow absolute -bottom-28 right-1/3 h-64 w-64 rounded-full bg-sky-300/10 blur-3xl"/></div>
      <div className="relative"><p className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3 py-1.5 text-xs font-bold uppercase tracking-[.16em] text-gold"><Sparkles size={14}/> Platform control center</p><h1 className="mt-4 text-3xl text-white md:text-4xl">Good to see you.</h1><p className="mt-2 max-w-xl text-sm leading-6 text-slate-300">A live view of BizStarter’s community, businesses and activity. Keep the platform useful, welcoming and growing.</p></div>
    </header>
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">{metrics.map(({ label, value, icon: Icon, tone, hint }, i) => <div key={label} className={`card card-interactive motion-rise motion-delay-${i + 1} group p-5`}><div className="flex items-start justify-between"><div><p className="text-sm font-medium text-slate-500">{label}</p><p className="mt-2 text-3xl font-bold tracking-tight text-navy">{value === 'last7Days' ? d.newRegistrations.last7Days : d[value]}</p></div><span className={`rounded-2xl p-3 ${tone} transition-transform group-hover:rotate-3 group-hover:scale-110`}><Icon size={20}/></span></div><p className="mt-3 text-xs text-slate-500">{typeof hint === 'function' ? hint(d) : hint}</p></div>)}</div>
    <div className="mt-6 grid gap-6 xl:grid-cols-[1.1fr_.9fr]">
      <section className="card motion-rise motion-delay-2"><div className="flex items-start justify-between gap-4"><div><p className="text-xs font-bold uppercase tracking-[.14em] text-gold-dark">Latest 6 events</p><h2 className="mt-1 text-xl">Free-tool activity</h2><p className="mt-1 text-sm text-slate-500">Last 30 days: {d.toolUsage.views} views · {d.toolUsage.downloads} downloads</p></div><span className="rounded-2xl bg-gold/10 p-3 text-gold-dark"><Eye size={20}/></span></div>
        {(d.recentToolActivity || []).length ? <ul className="mt-4 divide-y divide-slate-100">{(d.recentToolActivity || []).map(e => <li key={e.id} className="flex items-center justify-between gap-4 py-3"><div className="min-w-0"><p className="truncate text-sm font-semibold text-slate-700">{e.tool}</p><p className="mt-1 text-xs text-slate-500">{when(e.createdAt)}</p></div><Badge tone={e.event === 'download' ? 'amber' : 'slate'}>{e.event}</Badge></li>)}</ul> : <p className="mt-5 rounded-xl bg-slate-50 p-4 text-sm text-slate-500">No tool activity recorded yet.</p>}
        <Link to="/admin/activity?type=tools" className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-navy transition hover:gap-3">View all tool activity <ArrowUpRight size={15}/></Link>
      </section>
      <section className="card motion-rise motion-delay-3"><div className="flex items-start justify-between gap-4"><div><p className="text-xs font-bold uppercase tracking-[.14em] text-gold-dark">Latest 6 events</p><h2 className="mt-1 text-xl">Recent activity</h2></div><span className="rounded-2xl bg-sky-50 p-3 text-sky-700"><Clock size={20}/></span></div>
        {d.recentActivity.length ? <ul className="mt-4 divide-y divide-slate-100">{d.recentActivity.map(a => <li key={a.id} className="py-3"><p className="text-sm font-semibold text-slate-700">{a.action}</p><p className="mt-1 text-xs text-slate-500">{a.user?.email || 'system'} · {when(a.createdAt)}</p></li>)}</ul> : <p className="mt-5 rounded-xl bg-slate-50 p-4 text-sm text-slate-500">No activity yet.</p>}
        <Link to="/admin/activity" className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-navy transition hover:gap-3">View all activity <ArrowUpRight size={15}/></Link>
      </section>
    </div>
  </>}</Gate></div>
}

function MessageComposer({ target, onClose }) {
  const [email, setEmail] = useState(true), [notification, setNotification] = useState(true)
  const [emailSubject, setEmailSubject] = useState(''), [emailBody, setEmailBody] = useState('')
  const [notificationTitle, setNotificationTitle] = useState(''), [notificationBody, setNotificationBody] = useState('')
  const [error, setError] = useState(''), [result, setResult] = useState(''), [resultKind, setResultKind] = useState('success'), [sending, setSending] = useState(false)
  const targetLabel = target === 'all' ? 'All active users' : `${target.name} (${target.email})`
  const send = async e => {
    e.preventDefault(); setError(''); setResult('')
    if (!email && !notification) { setError('Select at least one delivery method.'); return }
    if (email && (!emailSubject.trim() || !emailBody.trim())) { setError('Enter an email subject and message.'); return }
    if (email && /[\r\n]/.test(emailSubject)) { setError('Email subject must be a single line.'); return }
    if (notification && (!notificationTitle.trim() || !notificationBody.trim())) { setError('Enter a notification title and message.'); return }
    setSending(true)
    try {
      const { data } = await api.post('/admin/messages', {
        recipient: target === 'all' ? 'all' : target.id, email, notification,
        emailSubject, emailBody, notificationTitle, notificationBody,
      })
      const d = data.data
      const emailResult = email ? ` · ${d.emailSent} emails sent${d.emailFailed ? `, ${d.emailFailed} failed${d.failedRecipients.length ? ` (${d.failedRecipients.join(', ')}${d.emailFailed > d.failedRecipients.length ? ', …' : ''})` : ''}` : ''}` : ''
      setResultKind(d.emailFailed ? 'error' : 'success')
      setResult(`Message processed for ${d.recipients} user${d.recipients === 1 ? '' : 's'}${notification ? ` · ${d.notificationSent} dashboard notifications created` : ''}${emailResult}${d.emailError ? ` · ${d.emailError}` : ''}.`)
      if (d.emailFailed && d.notificationSent) setNotification(false)
    } catch (e) { setError(apiError(e)) }
    finally { setSending(false) }
  }
  return <form onSubmit={send} className="card mb-5 space-y-4" noValidate>
    <div className="flex items-start justify-between gap-3"><div><h2 className="text-lg font-bold text-navy">Compose message</h2><p className="mt-1 text-sm text-slate-500">To: {targetLabel}. Use {'{{name}}'} or {'{{email}}'} to personalize each recipient's message.</p></div><button type="button" className="rounded-lg p-2 text-slate-500 hover:bg-slate-100" aria-label="Close message composer" onClick={onClose}><X size={18}/></button></div>
    <div className="flex flex-wrap gap-5">
      <label className="flex items-center gap-2 text-sm font-medium"><input type="checkbox" checked={email} onChange={e => setEmail(e.target.checked)}/><Mail size={16}/> Email</label>
      <label className="flex items-center gap-2 text-sm font-medium"><input type="checkbox" checked={notification} onChange={e => setNotification(e.target.checked)}/><Bell size={16}/> Dashboard notification</label>
    </div>
    {email && <div className="grid gap-3">
      <label className="grid gap-1 text-sm font-medium">Email subject<input className="input" maxLength={150} value={emailSubject} onChange={e => setEmailSubject(e.target.value)} required/></label>
      <label className="grid gap-1 text-sm font-medium">Email message<textarea className="input min-h-32" maxLength={5000} value={emailBody} onChange={e => setEmailBody(e.target.value)} required/></label>
    </div>}
    {notification && <div className="grid gap-3 rounded-xl bg-slate-50 p-4">
      <label className="grid gap-1 text-sm font-medium">Notification title<input className="input" maxLength={150} value={notificationTitle} onChange={e => setNotificationTitle(e.target.value)} required/></label>
      <label className="grid gap-1 text-sm font-medium">Notification message<textarea className="input min-h-24" maxLength={500} value={notificationBody} onChange={e => setNotificationBody(e.target.value)} required/></label>
      <p className="text-xs text-slate-500">Dashboard notification messages are limited to 500 characters.</p>
    </div>}
    <Alert>{error}</Alert><Alert kind={resultKind}>{result}</Alert>
    <button className="btn-gold" disabled={sending || (!!result && resultKind === 'success')}><Send size={16}/>{sending ? 'Sending…' : 'Send message'}</button>
  </form>
}

export function AdminUsers() {
  const [q, setQ] = useState(''), [status, setStatus] = useState(''), [page, setPage] = useState(1), [err, setErr] = useState('')
  const [messageTarget, setMessageTarget] = useState(null)
  const f = useFetch('/admin/users', { ...(q && { q }), ...(status && { status }), page })
  const toggle = async u => { const next = u.status === 'ACTIVE' ? 'SUSPENDED' : 'ACTIVE'; if (!window.confirm(`${next === 'SUSPENDED' ? 'Suspend' : 'Reactivate'} ${u.email}?`)) return; setErr(''); try { await api.patch(`/admin/users/${u.id}/status`, { status: next }); f.reload() } catch (e) { setErr(apiError(e)) } }
  return <div><PageHeader title="Users">{!messageTarget && <button className="btn-gold" onClick={() => setMessageTarget('all')}><Mail size={16}/>Message all active users</button>}</PageHeader>
    {messageTarget && <MessageComposer key={messageTarget === 'all' ? 'all' : messageTarget.id} target={messageTarget} onClose={() => setMessageTarget(null)}/>}
    <Search placeholder="Search name or email" onApply={v => { setPage(1); setQ(v) }}><select className="input w-40" aria-label="Status" value={status} onChange={e => { setPage(1); setStatus(e.target.value) }}><option value="">All statuses</option><option value="ACTIVE">Active</option><option value="SUSPENDED">Suspended</option></select></Search>
    <Alert>{err}</Alert><Gate f={f}>{d => !d.users.length ? <Empty title="No users found">Try a different search.</Empty> : <><Table head={['User', 'Business', 'Role', 'Status', 'Last login', '']}>{d.users.map(u => <tr key={u.id}>
      <td className="px-4 py-3">{u.name}<div className="text-xs text-slate-500">{u.email}</div></td><td className="px-4 py-3">{u.ownedBusinesses.map(b => b.name).join(', ') || '—'}</td><td className="px-4 py-3">{u.role === 'SUPER_ADMIN' ? <Badge tone="amber">Admin</Badge> : 'User'}</td>
      <td className="px-4 py-3"><Badge tone={u.status === 'ACTIVE' ? 'green' : 'red'}>{u.status === 'ACTIVE' ? 'Active' : 'Suspended'}</Badge></td><td className="px-4 py-3">{when(u.lastLoginAt)}</td>
      <td className="px-4 py-3 text-right"><div className="flex justify-end gap-2">{u.role === 'USER' && <Link className="btn-outline" to={`/admin/users/${u.id}/activity`}><Activity size={15}/>Activity</Link>}{u.role === 'USER' && u.status === 'ACTIVE' && <button className="btn-outline" onClick={() => setMessageTarget(u)}>Message</button>}{u.role !== 'SUPER_ADMIN' && <button className="btn-outline" onClick={() => toggle(u)}>{u.status === 'ACTIVE' ? 'Suspend' : 'Activate'}</button>}</div></td></tr>)}</Table><Pager p={d.pagination} onPage={setPage}/></>}</Gate></div>
}

export function AdminUserActivity() {
  const { id } = useParams(), f = useFetch(`/admin/users/${id}/activity`)
  return <div><Gate f={f}>{d => <>
    <PageHeader title="User activity"><Link className="btn-outline" to="/admin/users">Back to users</Link></PageHeader>
    <section className="card mb-5 flex flex-wrap items-start justify-between gap-4">
      <div><h2 className="text-xl font-bold text-navy">{d.user.name}</h2><p className="mt-1 text-sm text-slate-600">{d.user.email}</p>
        <p className="mt-3 text-sm text-slate-500">Registered {when(d.user.createdAt)} · Last login {when(d.user.lastLoginAt)} · Last active {when(d.user.lastActiveAt)}</p></div>
      <Badge tone={d.user.status === 'ACTIVE' ? 'green' : 'red'}>{d.user.status === 'ACTIVE' ? 'Active' : 'Suspended'}</Badge>
    </section>
    <div className="mb-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      <Stat label="Invoices generated" value={d.activity.invoicesGenerated}/>
      <Stat label="Receipts generated" value={d.activity.receiptsGenerated}/>
      <Stat label="Sales records created" value={d.activity.salesCreated}/>
      <Stat label="Expense records created" value={d.activity.expensesCreated}/>
    </div>
    <section className="mb-6"><h2 className="mb-3 text-xl">Businesses</h2>{d.businesses.length
      ? <div className="grid gap-4 md:grid-cols-2">{d.businesses.map(b => <article key={b.id} className="card">
        <div className="flex items-start justify-between gap-3"><div><h3 className="font-bold text-navy">{b.name}</h3><p className="mt-1 text-sm text-slate-500">{[b.type, b.country, b.currency].filter(Boolean).join(' · ') || 'Business profile'}</p></div><Badge tone={b.deletedAt ? 'slate' : b.onboardingCompleted ? 'green' : 'amber'}>{b.deletedAt ? 'Deleted' : b.onboardingCompleted ? 'Active' : 'Setup incomplete'}</Badge></div>
        <p className="mt-3 text-xs text-slate-500">Created {when(b.createdAt)}</p>
        <p className="mt-3 text-sm text-slate-600">{b.activity.invoicesGenerated} invoices · {b.activity.receiptsGenerated} receipts · {b.activity.salesCreated} sales · {b.activity.expensesCreated} expenses</p>
      </article>)}</div>
      : <Empty title="No business accounts">This user has not created a business workspace.</Empty>}</section>
    <div className="grid gap-6 xl:grid-cols-2">
      <section><h2 className="mb-3 text-xl">Most-used tools</h2>{d.toolsUsed.length
        ? <Table head={['Tool', 'Views', 'Downloads', 'Uses']}>{d.toolsUsed.map(t => <tr key={t.tool}><td className="px-4 py-3">{t.title}</td><td className="px-4 py-3">{t.views}</td><td className="px-4 py-3">{t.downloads}</td><td className="px-4 py-3 font-semibold">{t.uses}</td></tr>)}</Table>
        : <Empty title="No tracked tool activity">Signed-in tool activity will appear here as it is recorded.</Empty>}</section>
      <section><h2 className="mb-3 text-xl">Recent activity</h2>{d.recentActivity.length
        ? <ul className="card divide-y divide-slate-100">{d.recentActivity.map(item => <li key={item.id} className="flex flex-wrap items-center justify-between gap-2 py-3 first:pt-0 last:pb-0"><span className="text-sm font-semibold text-slate-700">{item.action.replace(/\./g, ' ')}</span><span className="text-xs text-slate-500">{item.business?.name ? `${item.business.name} · ` : ''}{when(item.createdAt)}</span></li>)}</ul>
        : <Empty title="No activity recorded">Activity will appear here after the user signs in or uses the platform.</Empty>}</section>
    </div>
  </>}</Gate></div>
}

export function AdminBusinesses() {
  const [q, setQ] = useState(''), [page, setPage] = useState(1), f = useFetch('/admin/businesses', { ...(q && { q }), page })
  return <div><PageHeader title="Business accounts"/><Search placeholder="Search business or owner email" onApply={v => { setPage(1); setQ(v) }}/>
    <p className="mb-3 text-xs text-slate-500">Account metadata only. Admins cannot see a business's financial records.</p>
    <Gate f={f}>{d => !d.businesses.length ? <Empty title="No businesses found">Try a different search.</Empty> : <><Table head={['Business', 'Owner', 'Country', 'Currency', 'Records', 'Created']}>{d.businesses.map(b => <tr key={b.id}>
      <td className="px-4 py-3">{b.name}<div className="text-xs text-slate-500">{b.type || ''}</div></td><td className="px-4 py-3">{b.owner.email} {b.owner.status === 'SUSPENDED' && <Badge tone="red">Suspended</Badge>}</td><td className="px-4 py-3">{b.country}</td><td className="px-4 py-3">{b.currency}</td>
      <td className="px-4 py-3 text-xs">{b._count.customers} customers · {b._count.products} products · {b._count.sales} sales · {b._count.invoices} invoices</td><td className="px-4 py-3">{new Date(b.createdAt).toLocaleDateString()}</td></tr>)}</Table><Pager p={d.pagination} onPage={setPage}/></>}</Gate></div>
}

export function AdminTools() {
  const f = useFetch('/admin/tools'), [err, setErr] = useState('')
  const set = async (t, isPublished) => { setErr(''); try { await api.patch(`/admin/tools/${t.slug}`, { isPublished }); f.reload() } catch (e) { setErr(apiError(e)) } }
  return <div><PageHeader title="Public tools"/><p className="mb-3 text-sm text-slate-600">Unpublished tools disappear from the public site. Views and downloads cover the last 30 days.</p><Alert>{err}</Alert>
    <Gate f={f}>{d => <Table head={['Tool', 'Views', 'Downloads', 'Published']}>{d.tools.map(t => <tr key={t.slug}><td className="px-4 py-3">{t.title}<div className="text-xs text-slate-500">{t.slug}</div></td><td className="px-4 py-3">{t.views30d}</td><td className="px-4 py-3">{t.downloads30d}</td>
      <td className="px-4 py-3"><label className="flex items-center gap-2"><input type="checkbox" checked={t.isPublished} onChange={e => set(t, e.target.checked)}/>{t.isPublished ? 'Live' : 'Hidden'}</label></td></tr>)}</Table>}</Gate></div>
}

const planSchema = z.object({ code: z.string().regex(/^[a-z0-9_-]{2,40}$/, 'Lowercase letters, numbers, - or _').optional().or(z.literal('')), name: z.string().trim().min(2, 'Enter a name'), description: z.string().max(300).optional(), monthlyPrice: z.coerce.number().min(0), currency: z.enum(['NGN', 'USD']), features: z.string().optional(), isActive: z.boolean() })
export function AdminSubscriptions() {
  const f = useFetch('/admin/subscriptions'), [form, setForm] = useState(null), [error, setError] = useState('')
  const h = useForm({ resolver: zodResolver(planSchema) }), e = h.formState.errors
  const open = p => { setError(''); setForm(p || {}); h.reset(p ? { code: p.code, name: p.name, description: p.description || '', monthlyPrice: Number(p.monthlyPrice), currency: p.currency, features: (p.features || []).join(', '), isActive: p.isActive } : { code: '', name: '', description: '', monthlyPrice: 0, currency: 'USD', features: '', isActive: true }) }
  const save = async v => { setError(''); const features = (v.features || '').split(',').map(x => x.trim()).filter(Boolean), body = { name: v.name, description: v.description ?? '', monthlyPrice: v.monthlyPrice, currency: v.currency, features, isActive: v.isActive }
    try { form.id ? await api.patch(`/admin/subscriptions/plans/${form.id}`, body) : await api.post('/admin/subscriptions/plans', { code: v.code, ...body }); setForm(null); f.reload() } catch (x) { setError(apiError(x)) } }
  return <div><PageHeader title="Subscription plans">{!form && <button className="btn-gold" onClick={() => open()}><Plus size={16}/>New plan</button>}</PageHeader>
    <div className="card mb-4 text-sm text-amber-800 bg-amber-50">BizStarter launches free. Plans are structure only: no payments are collected and nothing is enforced.</div>
    {form && <form onSubmit={h.handleSubmit(save)} className="card mb-6 grid gap-4 sm:grid-cols-2" noValidate><h2 className="text-lg sm:col-span-2">{form.id ? 'Edit plan' : 'New plan'}</h2>
      {!form.id && <TextField id="code" label="Code *" hint="e.g. premium" error={e.code?.message} {...h.register('code')}/>}<TextField id="name" label="Name *" error={e.name?.message} {...h.register('name')}/><TextField id="description" label="Description" {...h.register('description')}/>
      <TextField id="monthlyPrice" label="Monthly price" type="number" step="any" error={e.monthlyPrice?.message} {...h.register('monthlyPrice')}/><SelectField id="currency" label="Currency" options={[['USD', 'USD'], ['NGN', 'NGN']]} {...h.register('currency')}/>
      <TextField id="features" label="Features (comma separated)" hint="e.g. advanced_reports, extra_exports" {...h.register('features')}/><label className="flex items-center gap-2 text-sm"><input type="checkbox" {...h.register('isActive')}/>Active</label>
      <div className="sm:col-span-2"><Alert>{error}</Alert></div><div className="flex gap-2 sm:col-span-2"><button className="btn-gold" disabled={h.formState.isSubmitting}>Save plan</button><button type="button" className="btn-outline" onClick={() => setForm(null)}>Cancel</button></div></form>}
    <Gate f={f}>{d => !d.plans.length ? <Empty title="No plans yet">Run the seed script to create the Free plan, or add one here.</Empty> : <Table head={['Plan', 'Price', 'Features', 'Subscribers', 'Status', '']}>{d.plans.map(p => <tr key={p.id}><td className="px-4 py-3">{p.name}<div className="text-xs text-slate-500">{p.code}</div></td><td className="px-4 py-3">{Number(p.monthlyPrice)} {p.currency}</td>
      <td className="px-4 py-3 text-xs">{(p.features || []).join(', ') || '—'}</td><td className="px-4 py-3">{p._count.subscriptions}</td><td className="px-4 py-3"><Badge tone={p.isActive ? 'green' : 'slate'}>{p.isActive ? 'Active' : 'Inactive'}</Badge></td>
      <td className="px-4 py-3 text-right"><button aria-label="Edit plan" className="text-slate-500 hover:text-navy" onClick={() => open(p)}><Pencil size={16}/></button></td></tr>)}</Table>}</Gate></div>
}

export function AdminActivity() {
  const [params, setParams] = useSearchParams(), type = params.get('type') === 'tools' ? 'tools' : 'audit'
  const [q, setQ] = useState(''), [event, setEvent] = useState(''), [page, setPage] = useState(1)
  const f = useFetch(type === 'tools' ? '/admin/tool-activity' : '/admin/activity', type === 'tools'
    ? { ...(q && { tool: q }), ...(event && { event }), page }
    : { ...(q && { action: q }), page })
  const selectType = next => { setParams(next === 'tools' ? { type: 'tools' } : {}); setQ(''); setEvent(''); setPage(1) }
  return <div><PageHeader title="Activity history"/>
    <div className="mb-5 flex gap-2 border-b border-slate-200"><button className={`rounded-t-xl px-4 py-3 text-sm font-semibold transition ${type === 'audit' ? 'border-b-2 border-gold text-navy' : 'text-slate-500 hover:text-navy'}`} onClick={() => selectType('audit')}>Platform activity</button><button className={`rounded-t-xl px-4 py-3 text-sm font-semibold transition ${type === 'tools' ? 'border-b-2 border-gold text-navy' : 'text-slate-500 hover:text-navy'}`} onClick={() => selectType('tools')}>Free-tool activity</button></div>
    <Search key={type} placeholder={type === 'tools' ? 'Filter by tool name' : 'Filter by action (e.g. admin.user)'} onApply={v => { setPage(1); setQ(v) }}>
      {type === 'tools' && <select className="input w-40" aria-label="Event type" value={event} onChange={e => { setPage(1); setEvent(e.target.value) }}><option value="">All events</option><option value="view">Views</option><option value="download">Downloads</option></select>}
    </Search>
    <Gate f={f}>{d => type === 'tools'
      ? !d.events.length ? <Empty title="No tool activity found">Try a different tool name or event type.</Empty> : <><Table head={['When', 'Tool', 'Event']}>{d.events.map(e => <tr key={e.id}><td className="whitespace-nowrap px-4 py-3">{when(e.createdAt)}</td><td className="px-4 py-3">{e.tool}</td><td className="px-4 py-3"><Badge tone={e.event === 'download' ? 'amber' : 'slate'}>{e.event}</Badge></td></tr>)}</Table><Pager p={d.pagination} onPage={setPage}/></>
      : !d.logs.length ? <Empty title="No platform activity found">Nothing matches this filter.</Empty> : <><Table head={['When', 'Who', 'Action', 'Entity']}>{d.logs.map(l => <tr key={l.id}><td className="whitespace-nowrap px-4 py-3">{when(l.createdAt)}</td><td className="px-4 py-3">{l.user?.email || 'system'}</td><td className="px-4 py-3">{l.action}</td><td className="px-4 py-3 text-xs">{l.entity || ''} {l.entityId ? `· ${l.entityId.slice(0, 8)}` : ''}</td></tr>)}</Table><Pager p={d.pagination} onPage={setPage}/></>}</Gate></div>
}
export function AdminSettings() {
  const f = useFetch('/admin/settings'), Row = ({ k, v }) => <div className="flex justify-between py-3 text-sm"><span>{k}</span><span>{typeof v === 'boolean' ? <Badge tone={v ? 'green' : 'amber'}>{v ? 'Configured' : 'Not configured'}</Badge> : v}</span></div>
  return <div><PageHeader title="Platform settings"/><Gate f={f}>{d => <div className="card max-w-xl divide-y divide-slate-100"><Row k="Environment" v={d.environment}/><Row k="Version" v={d.version}/><Row k="Email (SMTP)" v={d.smtpConfigured}/><Row k="Logo uploads (Cloudinary)" v={d.cloudinaryConfigured}/></div>}</Gate>
    <p className="mt-3 text-xs text-slate-500">Secrets are never shown here. Configure integrations through environment variables.</p></div>
}
