import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { useForm, useFieldArray, useWatch } from 'react-hook-form'; import { zodResolver } from '@hookform/resolvers/zod'; import { z } from 'zod'
import { Plus, Trash2, Download, Pencil } from 'lucide-react'
import { useAuth } from '../../context/AuthContext.jsx'; import { useFetch } from '../../hooks/useFetch.js'; import { api, apiError } from '../../services/api.js'
import { PageHeader, Empty, Loading, ErrorBox, Badge, Pager, Table } from '../../components/common/ui.jsx'
import { TextField, SelectField, Alert } from '../../components/forms/Field.jsx'
import { formatMoney } from '../../utils/calculators.js'; import { docTotals, fmtDate, dateInput, METHODS, METHOD_LABEL } from '../../utils/sales.js'
import { KINDS, STATUS_LABEL, STATUS_TONE } from './config.js'; import { downloadDocPdf } from './docPdf.js'
const Status = ({ s }) => <Badge tone={STATUS_TONE[s]}>{STATUS_LABEL[s]}</Badge>

export function DocList({ kind }) {
  const K = KINDS[kind], { business: b } = useAuth(), [f, setF] = useState({ q: '', status: '', from: '', to: '' }), [applied, setApplied] = useState({}), [page, setPage] = useState(1)
  const { data, loading, error, reload } = useFetch(K.api, { ...Object.fromEntries(Object.entries(applied).filter(([, v]) => v)), page }), set = k => e => setF({ ...f, [k]: e.target.value })
  return <div><PageHeader title={K.plural}><Link to={`${K.route}/new`} className="btn-gold"><Plus size={16}/>New {K.title.toLowerCase()}</Link></PageHeader>
    <form className="card mb-4 grid gap-3 sm:grid-cols-5" onSubmit={e => { e.preventDefault(); setPage(1); setApplied(f) }}>
      <input className="input sm:col-span-2" placeholder="Search number or customer" aria-label="Search" value={f.q} onChange={set('q')}/>
      <select className="input" aria-label="Status" value={f.status} onChange={set('status')}><option value="">All statuses</option>{K.statuses.map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select>
      <input type="date" className="input" aria-label="From date" value={f.from} onChange={set('from')}/><input type="date" className="input" aria-label="To date" value={f.to} onChange={set('to')}/>
      <button className="btn-primary sm:col-span-5 sm:w-32">Apply filters</button></form>
    {loading ? <Loading/> : error ? <ErrorBox message={error} onRetry={reload}/> : !data[K.list].length ? <Empty title={`No ${K.plural.toLowerCase()} found`}>{Object.values(applied).some(Boolean) ? 'Try different filters.' : `Create your first ${K.title.toLowerCase()}.`}</Empty> : <>
      <Table head={['Number', 'Date', 'Customer', 'Total', ...(kind === 'invoice' ? ['Balance'] : []), 'Status']}>{data[K.list].map(d => <tr key={d.id}>
        <td className="px-4 py-3"><Link className="font-medium text-navy underline" to={`${K.route}/${d.id}`}>{d.number}</Link></td><td className="px-4 py-3">{fmtDate(d.issueDate, b.timezone)}</td><td className="px-4 py-3">{d.customer?.name || '—'}</td>
        <td className="px-4 py-3">{formatMoney(d.total, d.currency)}</td>{kind === 'invoice' && <td className="px-4 py-3">{formatMoney(d.balance, d.currency)}</td>}<td className="px-4 py-3"><Status s={d.displayStatus}/></td></tr>)}</Table>
      <Pager p={data.pagination} onPage={setPage}/></>}</div>
}

const schema = z.object({ customerId: z.string().optional(), issueDate: z.string().optional(), dueDate: z.string().optional(), validUntil: z.string().optional(),
  items: z.array(z.object({ productId: z.string().optional(), description: z.string().trim().min(1, 'Required'), quantity: z.coerce.number({ invalid_type_error: 'Number' }).positive('> 0'), unitPrice: z.coerce.number({ invalid_type_error: 'Number' }).min(0) })).min(1),
  discountType: z.enum(['fixed', 'percent']), discountValue: z.coerce.number().min(0).optional().or(z.literal('')), taxName: z.string().max(30).optional(), taxRate: z.coerce.number().min(0).max(100).optional().or(z.literal('')), notes: z.string().max(2000).optional(), terms: z.string().max(2000).optional() })

function DocFormInner({ kind, existing }) {
  const K = KINDS[kind], { business: b } = useAuth(), nav = useNavigate(), [error, setError] = useState('')
  const prods = useFetch('/products', { status: 'active', pageSize: 100 }), custs = useFetch('/customers', { pageSize: 100 }), products = prods.data?.products || []
  const e0 = existing, tz = b.timezone
  const f = useForm({ resolver: zodResolver(schema), defaultValues: e0 ? { customerId: e0.customerId || '', issueDate: dateInput(e0.issueDate, tz), [K.dateField]: e0[K.dateField] ? dateInput(e0[K.dateField], tz) : '', discountType: 'fixed', discountValue: Number(e0.discountAmount), taxName: e0.taxName || '', taxRate: e0.taxRate ?? '', [K.noteField]: e0[K.noteField] || '',
      items: e0.items.map(i => ({ productId: i.productId || '', description: i.description, quantity: Number(i.quantity), unitPrice: Number(i.unitPrice) })) }
    : { customerId: '', issueDate: new Date().toLocaleDateString('en-CA'), [K.dateField]: '', discountType: 'fixed', discountValue: '', taxName: b.taxName || '', taxRate: b.taxRate ?? '', items: [{ productId: '', description: '', quantity: 1, unitPrice: '' }] } })
  const { fields, append, remove } = useFieldArray({ control: f.control, name: 'items' }), w = useWatch({ control: f.control }), t = docTotals(w.items, w.discountType, w.discountValue, w.taxRate), M = v => formatMoney(v, b.currency), er = f.formState.errors
  const pick = (i, id) => { const p = products.find(x => x.id === id); f.setValue(`items.${i}.productId`, id); if (p) { f.setValue(`items.${i}.description`, p.name); f.setValue(`items.${i}.unitPrice`, Number(p.sellingPrice)) } }
  const submit = issue => f.handleSubmit(async v => {
    setError(''); const body = { ...v, discountValue: v.discountValue === '' ? 0 : v.discountValue, items: v.items.map(({ productId, ...i }) => ({ ...i, ...(kind === 'invoice' && productId && { productId }) })) }
    for (const k of ['customerId', 'issueDate', K.dateField, 'taxRate']) if (body[k] === '' || body[k] === undefined) delete body[k]
    if (kind === 'invoice') { delete body.terms; if (issue) body.issue = true } else delete body.notes
    try { const r = e0 ? await api.put(`${K.api}/${e0.id}`, body) : await api.post(K.api, body); nav(`${K.route}/${r.data.data[K.key].id}`, { replace: true }) } catch (x) { setError(apiError(x)) } })
  return <div><PageHeader title={e0 ? `Edit ${K.title.toLowerCase()} ${e0.number}` : `New ${K.title.toLowerCase()}`}/>
    <form onSubmit={submit(false)} className="space-y-6" noValidate>
      <div className="card grid gap-4 sm:grid-cols-3"><SelectField id="customerId" label="Customer" options={[['', 'No customer'], ...(custs.data?.customers || []).map(c => [c.id, c.name])]} {...f.register('customerId')}/>
        <TextField id="issueDate" label="Issue date" type="date" {...f.register('issueDate')}/><TextField id={K.dateField} label={K.dateLabel} type="date" {...f.register(K.dateField)}/></div>
      <div className="card space-y-3"><h2 className="text-lg">Items</h2>
        {fields.map((fl, i) => <div key={fl.id} className="grid grid-cols-12 gap-2">
          {products.length > 0 && <select aria-label="Product" className="input col-span-12" value={w.items?.[i]?.productId || ''} onChange={e => pick(i, e.target.value)}><option value="">Custom item or service</option>{products.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}</select>}
          <div className="col-span-12 sm:col-span-6"><input aria-label="Description" placeholder="Description" className="input" {...f.register(`items.${i}.description`)}/><p className="text-xs text-red-600">{er.items?.[i]?.description?.message}</p></div>
          <input aria-label="Quantity" type="number" step="any" className="input col-span-5 sm:col-span-2" {...f.register(`items.${i}.quantity`)}/><input aria-label="Unit price" placeholder="Price" type="number" step="any" className="input col-span-6 sm:col-span-3" {...f.register(`items.${i}.unitPrice`)}/>
          <button type="button" aria-label="Remove item" disabled={fields.length === 1} className="col-span-1 text-slate-400 hover:text-red-600 disabled:opacity-30" onClick={() => remove(i)}><Trash2 size={18}/></button></div>)}
        <button type="button" className="btn-outline" onClick={() => append({ productId: '', description: '', quantity: 1, unitPrice: '' })}><Plus size={16}/>Add item</button></div>
      <div className="card grid gap-4 sm:grid-cols-2"><div className="flex gap-2"><div className="w-32"><SelectField id="discountType" label="Discount" options={[['fixed', `Amount (${b.currency})`], ['percent', 'Percent (%)']]} {...f.register('discountType')}/></div><div className="flex-1"><TextField id="discountValue" label="Value" type="number" step="any" {...f.register('discountValue')}/></div></div>
        <div className="flex gap-2"><div className="flex-1"><TextField id="taxName" label="Tax name" placeholder="e.g. VAT" {...f.register('taxName')}/></div><div className="w-28"><TextField id="taxRate" label="Rate %" type="number" step="any" error={er.taxRate?.message} {...f.register('taxRate')}/></div></div>
        <div className="sm:col-span-2"><label className="label" htmlFor="note">{K.noteLabel}</label><textarea id="note" rows={3} className="input" {...f.register(K.noteField)}/></div></div>
      <div className="card ml-auto max-w-sm space-y-1 text-sm"><div className="flex justify-between"><span>Subtotal</span><span>{M(t.subtotal)}</span></div><div className="flex justify-between"><span>Discount</span><span>- {M(t.discount)}</span></div><div className="flex justify-between"><span>Tax</span><span>{M(t.tax)}</span></div>
        <div className="flex justify-between border-t border-gold pt-2 text-base font-bold text-navy"><span>Total ({b.currency})</span><span>{M(t.total)}</span></div>{t.invalid && <p className="text-xs text-red-600">Discount is larger than the subtotal.</p>}</div>
      <Alert>{error}</Alert>
      <div className="flex flex-wrap gap-3"><button className="btn-primary" disabled={f.formState.isSubmitting}>{f.formState.isSubmitting ? 'Saving…' : 'Save draft'}</button>
        {kind === 'invoice' && !e0 && <button type="button" className="btn-gold" disabled={f.formState.isSubmitting} onClick={submit(true)}>Save & issue</button>}<button type="button" className="btn-outline" onClick={() => nav(e0 ? `${K.route}/${e0.id}` : K.route)}>Cancel</button></div></form></div>
}
export function DocForm({ kind }) {
  const { id } = useParams(), K = KINDS[kind], { data, loading, error, reload } = useFetch(id ? `${K.api}/${id}` : null)
  if (id && loading) return <Loading/>; if (id && error) return <ErrorBox message={error} onRetry={reload}/>
  if (id && data[K.key].status !== 'DRAFT') return <ErrorBox message="Only drafts can be edited."/>
  return <DocFormInner kind={kind} existing={id ? data[K.key] : null}/>
}

export function DocDetail({ kind }) {
  const { id } = useParams(), K = KINDS[kind], { business: b } = useAuth(), nav = useNavigate(), { data, loading, error, reload } = useFetch(`${K.api}/${id}`)
  const [pay, setPay] = useState(null), [err, setErr] = useState(''), [busy, setBusy] = useState(false)
  if (loading) return <Loading/>; if (error) return <ErrorBox message={error} onRetry={reload}/>
  const d = data[K.key], M = v => formatMoney(v, d.currency), s = d.displayStatus, bal = Number(d.balance ?? 0)
  const act = async fn => { setBusy(true); setErr(''); try { await fn(); setPay(null); await reload() } catch (x) { setErr(apiError(x)) } finally { setBusy(false) } }
  const post = (path, body) => act(() => api.post(`${K.api}/${id}/${path}`, body))
  const del = () => { if (window.confirm('Delete this draft?')) act(async () => { await api.delete(`${K.api}/${id}`); nav(K.route) }) }
  const convert = () => act(async () => { const r = await api.post(`${K.api}/${id}/convert`); nav(`/app/invoices/${r.data.data.invoice.id}`) })
  const sendPay = full => e => { e?.preventDefault(); post('payments', { amount: full ? bal : pay.amount, method: pay.method, ...(pay.reference && { reference: pay.reference }) }) }
  return <div><PageHeader title={`${K.title} ${d.number}`}>
    <button className="btn-outline" onClick={() => downloadDocPdf(kind, d, b)}><Download size={16}/>PDF</button>
    {d.status === 'DRAFT' && <Link to={`${K.route}/${id}/edit`} className="btn-outline"><Pencil size={16}/>Edit</Link>}</PageHeader>
    <div className="card flex flex-wrap items-center gap-x-6 gap-y-2 text-sm"><Status s={s}/><span>Issued {fmtDate(d.issueDate, b.timezone)}</span>{d[K.dateField] && <span>{K.dateLabel} {fmtDate(d[K.dateField], b.timezone)}</span>}
      <span>{d.customer ? <Link className="text-navy underline" to={`/app/customers/${d.customer.id}`}>{d.customer.name}</Link> : 'No customer'}</span>
      {kind === 'quotation' && d.invoice && <span>Converted to <Link className="text-navy underline" to={`/app/invoices/${d.invoice.id}`}>{d.invoice.number}</Link></span>}</div>
    <div className="mt-4"><Table head={['Item', 'Qty', 'Price', 'Total']}>{d.items.map(i => <tr key={i.id}><td className="px-4 py-3">{i.description}</td><td className="px-4 py-3">{Number(i.quantity)}</td><td className="px-4 py-3">{M(i.unitPrice)}</td><td className="px-4 py-3">{M(i.lineTotal)}</td></tr>)}</Table></div>
    <div className="card ml-auto mt-4 max-w-sm space-y-1 text-sm"><div className="flex justify-between"><span>Subtotal</span><span>{M(d.subtotal)}</span></div><div className="flex justify-between"><span>Discount</span><span>- {M(d.discountAmount)}</span></div><div className="flex justify-between"><span>{d.taxName || 'Tax'}</span><span>{M(d.taxAmount)}</span></div>
      <div className="flex justify-between border-t border-gold pt-2 font-bold text-navy"><span>Total</span><span>{M(d.total)}</span></div>
      {kind === 'invoice' && <><div className="flex justify-between"><span>Paid</span><span>{M(d.amountPaid)}</span></div><div className="flex justify-between font-semibold"><span>Balance due</span><span>{M(bal)}</span></div></>}</div>
    {(d.notes || d.terms) && <div className="card mt-4 text-sm"><p className="font-medium text-navy">{K.noteLabel}</p><p className="mt-1 whitespace-pre-line text-slate-600">{d.notes || d.terms}</p></div>}
    <div className="mt-6 flex flex-wrap gap-3">
      {kind === 'invoice' && d.status === 'DRAFT' && <><button className="btn-gold" disabled={busy} onClick={() => post('issue')}>Issue invoice</button><button className="btn-outline" disabled={busy} onClick={del}>Delete draft</button></>}
      {kind === 'invoice' && ['ISSUED', 'PARTIALLY_PAID'].includes(d.status) && <button className="btn-primary" onClick={() => setPay(pay ? null : { amount: '', method: 'BANK_TRANSFER', reference: '' })}>Record payment</button>}
      {kind === 'invoice' && ['DRAFT', 'ISSUED'].includes(d.status) && Number(d.amountPaid) === 0 && <button className="btn-outline" disabled={busy} onClick={() => window.confirm('Cancel this invoice?') && post('cancel')}>Cancel invoice</button>}
      {kind === 'quotation' && d.status === 'DRAFT' && <><button className="btn-gold" disabled={busy} onClick={() => post('status', { status: 'SENT' })}>Mark as sent</button></>}
      {kind === 'quotation' && s === 'SENT' && <><button className="btn-gold" disabled={busy} onClick={() => post('status', { status: 'ACCEPTED' })}>Mark accepted</button><button className="btn-outline" disabled={busy} onClick={() => post('status', { status: 'REJECTED' })}>Mark rejected</button></>}
      {kind === 'quotation' && d.status === 'ACCEPTED' && !d.invoice && <button className="btn-gold" disabled={busy} onClick={convert}>Convert to invoice</button>}</div>
    {pay && <form onSubmit={sendPay(false)} className="card mt-4 grid gap-3 sm:grid-cols-4"><input className="input" type="number" step="any" min="0" max={bal} required placeholder={`Up to ${M(bal)}`} aria-label="Amount" value={pay.amount} onChange={e => setPay({ ...pay, amount: e.target.value })}/>
      <select className="input" aria-label="Method" value={pay.method} onChange={e => setPay({ ...pay, method: e.target.value })}>{METHODS.map(([k, l]) => <option key={k} value={k}>{l}</option>)}</select>
      <input className="input" placeholder="Reference (optional)" aria-label="Reference" value={pay.reference} onChange={e => setPay({ ...pay, reference: e.target.value })}/>
      <div className="flex gap-2"><button className="btn-gold" disabled={busy}>Save</button><button type="button" className="btn-outline" disabled={busy} onClick={sendPay(true)}>Mark fully paid</button></div></form>}
    <div className="mt-4"><Alert>{err}</Alert></div>
    {kind === 'invoice' && <><h2 className="mb-2 mt-8 text-lg">Payments</h2>{d.payments.length ? <Table head={['Date', 'Method', 'Reference', 'Amount']}>{d.payments.map(p => <tr key={p.id}><td className="px-4 py-3">{fmtDate(p.paidAt, b.timezone)}</td><td className="px-4 py-3">{METHOD_LABEL[p.method]}</td><td className="px-4 py-3">{p.reference || '—'}</td><td className="px-4 py-3">{M(p.amount)}</td></tr>)}</Table> : <p className="text-sm text-slate-500">No payments recorded.</p>}</>}</div>
}
