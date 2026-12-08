import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { useForm } from 'react-hook-form'; import { zodResolver } from '@hookform/resolvers/zod'; import { z } from 'zod'
import { Plus, Pencil, Trash2 } from 'lucide-react'
import { useAuth } from '../../context/AuthContext.jsx'; import { useFetch } from '../../hooks/useFetch.js'; import { api, apiError } from '../../services/api.js'
import { PageHeader, Empty, Loading, ErrorBox, Badge, Pager, Table, Stat } from '../../components/common/ui.jsx'
import { TextField, Alert } from '../../components/forms/Field.jsx'
import { formatMoney } from '../../utils/calculators.js'; import { fmtDate } from '../../utils/sales.js'
const schema = z.object({ name: z.string().trim().min(2, 'Enter a name'), phone: z.string().max(30).optional(), email: z.string().trim().email('Enter a valid email').or(z.literal('')).optional(), address: z.string().max(300).optional(), notes: z.string().max(1000).optional() })
const toForm = c => ({ name: c.name, phone: c.phone || '', email: c.email || '', address: c.address || '', notes: c.notes || '' })

function CustomerForm({ editing, onDone, onCancel }) {
  const [error, setError] = useState(''), f = useForm({ resolver: zodResolver(schema), defaultValues: editing ? toForm(editing) : {} }), e = f.formState.errors
  const submit = async v => { setError(''); try { editing ? await api.patch(`/customers/${editing.id}`, v) : await api.post('/customers', v); onDone() } catch (x) { setError(apiError(x)) } }
  return <form onSubmit={f.handleSubmit(submit)} className="card mb-6 grid gap-4 sm:grid-cols-2" noValidate><h2 className="text-lg sm:col-span-2">{editing ? 'Edit customer' : 'New customer'}</h2>
    <TextField id="name" label="Name *" error={e.name?.message} {...f.register('name')}/><TextField id="phone" label="Phone" type="tel" {...f.register('phone')}/><TextField id="email" label="Email" type="email" error={e.email?.message} {...f.register('email')}/><TextField id="address" label="Address" {...f.register('address')}/>
    <div className="sm:col-span-2"><TextField id="notes" label="Notes" {...f.register('notes')}/></div><div className="sm:col-span-2"><Alert>{error}</Alert></div>
    <div className="flex gap-2 sm:col-span-2"><button className="btn-gold" disabled={f.formState.isSubmitting}>{f.formState.isSubmitting ? 'Saving…' : 'Save customer'}</button><button type="button" className="btn-outline" onClick={onCancel}>Cancel</button></div></form>
}

export function CustomersList() {
  const { business: b } = useAuth(), [form, setForm] = useState(null), [q, setQ] = useState(''), [applied, setApplied] = useState(''), [page, setPage] = useState(1), [err, setErr] = useState('')
  const { data, loading, error, reload } = useFetch('/customers', { ...(applied && { q: applied }), page })
  const del = async c => { if (!window.confirm(`Delete ${c.name}? Their past sales and invoices are kept.`)) return; try { await api.delete(`/customers/${c.id}`); reload() } catch (x) { setErr(apiError(x)) } }
  return <div><PageHeader title="Customers">{!form && <button className="btn-gold" onClick={() => setForm({})}><Plus size={16}/>New customer</button>}</PageHeader>
    {form && <CustomerForm editing={form.id ? form : null} onCancel={() => setForm(null)} onDone={() => { setForm(null); reload() }}/>}
    <form className="card mb-4 flex gap-3" onSubmit={e => { e.preventDefault(); setPage(1); setApplied(q) }}><input className="input" placeholder="Search name, phone or email" aria-label="Search customers" value={q} onChange={e => setQ(e.target.value)}/><button className="btn-primary">Search</button></form>
    <Alert>{err}</Alert>
    {loading ? <Loading/> : error ? <ErrorBox message={error} onRetry={reload}/> : !data.customers.length ? <Empty title="No customers found">{applied ? 'Try a different search.' : 'Add customers to link them to sales and track what they owe.'}</Empty> : <>
      <Table head={['Name', 'Phone', 'Email', 'Outstanding', '']}>{data.customers.map(c => <tr key={c.id}><td className="px-4 py-3"><Link className="font-medium text-navy underline" to={`/app/customers/${c.id}`}>{c.name}</Link></td><td className="px-4 py-3">{c.phone || '—'}</td><td className="px-4 py-3">{c.email || '—'}</td>
        <td className="px-4 py-3">{Number(c.outstanding) > 0 ? <Badge tone="amber">{formatMoney(c.outstanding, b.currency)}</Badge> : '—'}</td>
        <td className="px-4 py-3 text-right"><button aria-label="Edit customer" className="mr-2 text-slate-500 hover:text-navy" onClick={() => setForm(c)}><Pencil size={16}/></button><button aria-label="Delete customer" className="text-slate-500 hover:text-red-600" onClick={() => del(c)}><Trash2 size={16}/></button></td></tr>)}</Table>
      <Pager p={data.pagination} onPage={setPage}/></>}</div>
}

export function CustomerProfile() {
  const { id } = useParams(), { business: b } = useAuth(), { data, loading, error, reload } = useFetch(`/customers/${id}`), [edit, setEdit] = useState(false)
  if (loading) return <Loading/>; if (error) return <ErrorBox message={error} onRetry={reload}/>
  const { customer: c, sales, invoices, totals: t } = data, M = v => formatMoney(v, t.currency)
  return <div><PageHeader title={c.name}>{!edit && <button className="btn-outline" onClick={() => setEdit(true)}><Pencil size={16}/>Edit</button>}</PageHeader>
    {edit ? <CustomerForm editing={c} onCancel={() => setEdit(false)} onDone={() => { setEdit(false); reload() }}/> : <div className="card mb-6 space-y-1 text-sm"><p>{c.phone || 'No phone'} · {c.email || 'No email'}</p>{c.address && <p>{c.address}</p>}{c.notes && <p className="text-slate-600">{c.notes}</p>}</div>}
    <div className="mb-6 grid gap-4 sm:grid-cols-3"><Stat label="Total purchases" value={M(t.totalSpent)} hint="Completed sales"/><Stat label="Number of sales" value={t.saleCount}/><Stat label="Outstanding balance" value={M(t.outstanding)} hint="Sales and issued invoices"/></div>
    <h2 className="mb-2 text-lg">Purchase history</h2>
    {sales.length ? <Table head={['Number', 'Date', 'Total', 'Paid', 'Status']}>{sales.map(s => <tr key={s.id}><td className="px-4 py-3"><Link className="text-navy underline" to={`/app/sales/${s.id}`}>{s.number}</Link></td><td className="px-4 py-3">{fmtDate(s.saleDate, b.timezone)}</td><td className="px-4 py-3">{M(s.total)}</td><td className="px-4 py-3">{M(s.amountPaid)}</td><td className="px-4 py-3">{s.status === 'CANCELLED' ? <Badge tone="red">Cancelled</Badge> : 'Completed'}</td></tr>)}</Table> : <p className="text-sm text-slate-500">No sales yet.</p>}
    <h2 className="mb-2 mt-8 text-lg">Invoices</h2>
    {invoices.length ? <Table head={['Number', 'Date', 'Total', 'Paid', 'Status']}>{invoices.map(i => <tr key={i.id}><td className="px-4 py-3"><Link className="text-navy underline" to={`/app/invoices/${i.id}`}>{i.number}</Link></td><td className="px-4 py-3">{fmtDate(i.issueDate, b.timezone)}</td><td className="px-4 py-3">{M(i.total)}</td><td className="px-4 py-3">{M(i.amountPaid)}</td><td className="px-4 py-3">{i.status}</td></tr>)}</Table> : <p className="text-sm text-slate-500">No invoices yet.</p>}</div>
}
