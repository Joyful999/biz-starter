import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { useForm, useFieldArray, useWatch } from 'react-hook-form'; import { zodResolver } from '@hookform/resolvers/zod'; import { z } from 'zod'
import { Plus, Trash2, Download, Ban } from 'lucide-react'
import { useAuth } from '../../context/AuthContext.jsx'; import { useFetch } from '../../hooks/useFetch.js'; import { api, apiError } from '../../services/api.js'
import { PageHeader, Empty, Loading, ErrorBox, Badge, Pager, Table } from '../../components/common/ui.jsx'
import { TextField, SelectField, Alert } from '../../components/forms/Field.jsx'
import { formatMoney } from '../../utils/calculators.js'; import { saleTotals, fmtDate, dateInput, METHODS, METHOD_LABEL } from '../../utils/sales.js'
import { buildPdf } from '../../utils/pdf.js'; import { META } from '../tools/DocumentGenerator.jsx'
import { track } from '../../utils/analytics.js'

export function SalesList() {
  const { business: b } = useAuth(), [f, setF] = useState({ q: '', status: '', from: '', to: '' }), [applied, setApplied] = useState({}), [page, setPage] = useState(1)
  const { data, loading, error, reload } = useFetch('/sales', { ...Object.fromEntries(Object.entries(applied).filter(([, v]) => v)), page })
  const set = k => e => setF({ ...f, [k]: e.target.value })
  return <div><PageHeader title="Sales"><Link to="/app/sales/new" className="btn-gold"><Plus size={16}/>New sale</Link></PageHeader>
    <form className="card mb-4 grid gap-3 sm:grid-cols-5" onSubmit={e => { e.preventDefault(); setPage(1); setApplied(f) }}>
      <input className="input sm:col-span-2" placeholder="Search number, customer or item" aria-label="Search sales" value={f.q} onChange={set('q')}/>
      <select className="input" aria-label="Status" value={f.status} onChange={set('status')}><option value="">All statuses</option><option value="COMPLETED">Completed</option><option value="CANCELLED">Cancelled</option></select>
      <input type="date" className="input" aria-label="From date" value={f.from} onChange={set('from')}/><input type="date" className="input" aria-label="To date" value={f.to} onChange={set('to')}/>
      <button className="btn-primary sm:col-span-5 sm:w-32">Apply filters</button></form>
    {loading ? <Loading/> : error ? <ErrorBox message={error} onRetry={reload}/> : !data.sales.length
      ? <Empty title="No sales found">{Object.values(applied).some(Boolean) ? 'Try different filters.' : 'Record your first sale to start tracking revenue.'}</Empty>
      : <><Table head={['Number', 'Date', 'Customer', 'Total', 'Balance', 'Status']}>{data.sales.map(s => <tr key={s.id}>
          <td className="px-4 py-3"><Link className="font-medium text-navy underline" to={`/app/sales/${s.id}`}>{s.number}</Link></td><td className="px-4 py-3">{fmtDate(s.saleDate, b.timezone)}</td><td className="px-4 py-3">{s.customer?.name || (s.customerType === 'ONLINE' ? 'Online customer' : 'Walk-in customer')}</td>
          <td className="px-4 py-3">{formatMoney(s.total, s.currency)}</td><td className="px-4 py-3">{formatMoney(Number(s.total) - Number(s.amountPaid), s.currency)}</td>
          <td className="px-4 py-3">{s.status === 'CANCELLED' ? <Badge tone="red">Cancelled</Badge> : Number(s.amountPaid) >= Number(s.total) ? <Badge tone="green">Paid</Badge> : <Badge tone="amber">Part-paid</Badge>}</td></tr>)}</Table>
        <Pager p={data.pagination} onPage={setPage}/></>}</div>
}

const itemSchema = z.object({ productId: z.string().optional(), description: z.string().trim().min(1, 'Required'), quantity: z.coerce.number({ invalid_type_error: 'Number' }).positive('> 0'), unitPrice: z.coerce.number({ invalid_type_error: 'Number' }).min(0), discountAmount: z.coerce.number().min(0).optional().or(z.literal('')) })
const saleSchema = z.object({ customerType: z.enum(['WALK_IN', 'ONLINE']), saleDate: z.string().min(1), items: z.array(itemSchema).min(1), taxRate: z.coerce.number().min(0).max(100).optional().or(z.literal('')), paymentMethod: z.enum(['CASH', 'BANK_TRANSFER', 'CARD', 'OTHER']),
  amountPaid: z.coerce.number().min(0).optional().or(z.literal('')), reference: z.string().max(100).optional(), notes: z.string().max(1000).optional() })

export function SaleForm() {
  const { business: b } = useAuth(), nav = useNavigate(), [error, setError] = useState('')
  const f = useForm({ resolver: zodResolver(saleSchema), defaultValues: { saleDate: new Date().toLocaleDateString('en-CA'), items: [{ productId: '', description: '', quantity: 1, unitPrice: '', discountAmount: '' }], customerType: 'WALK_IN', taxRate: b.taxRate ?? '', paymentMethod: 'CASH', amountPaid: '' } })
  const prods = useFetch('/products', { status: 'active', pageSize: 100 }), products = prods.data?.products || []
  const pick = (i, id) => { const p = products.find(x => x.id === id); f.setValue(`items.${i}.productId`, id); if (p) { f.setValue(`items.${i}.description`, p.name); f.setValue(`items.${i}.unitPrice`, Number(p.sellingPrice)) } }
  const { fields, append, remove } = useFieldArray({ control: f.control, name: 'items' }), w = useWatch({ control: f.control }), t = saleTotals(w.items, w.taxRate), M = v => formatMoney(v, b.currency), er = f.formState.errors
  const submit = async v => {
    setError(''); const body = { ...v, items: v.items.map(({ productId, ...i }) => ({ ...i, ...(productId && { productId }), discountAmount: i.discountAmount === '' ? 0 : i.discountAmount })) }
    for (const k of ['taxRate', 'amountPaid', 'reference', 'notes']) if (body[k] === '' || body[k] === undefined) delete body[k]
    try { const { data } = await api.post('/sales', body); nav(`/app/sales/${data.data.sale.id}`, { replace: true }) } catch (e) { setError(apiError(e)) }
  }
  return <div><PageHeader title="New sale"/>
    <form onSubmit={f.handleSubmit(submit)} className="space-y-6" noValidate>
      <div className="card space-y-3"><h2 className="text-lg">Items</h2>
        {fields.map((fl, i) => <div key={fl.id} className="grid grid-cols-12 gap-2">
          {products.length > 0 && <select aria-label="Product" className="input col-span-12" value={w.items?.[i]?.productId || ''} onChange={e => pick(i, e.target.value)}><option value="">Custom item or service</option>{products.map(p => <option key={p.id} value={p.id}>{p.name}{p.trackInventory ? ` (${Number(p.stockQty)} in stock)` : ''}</option>)}</select>}
          <div className="col-span-12 sm:col-span-5"><input aria-label="Description" placeholder="Item or service" className="input" {...f.register(`items.${i}.description`)}/><p className="text-xs text-red-600">{er.items?.[i]?.description?.message}</p></div>
          <input aria-label="Quantity" type="number" step="any" className="input col-span-4 sm:col-span-2" {...f.register(`items.${i}.quantity`)}/>
          <input aria-label="Unit price" placeholder="Price" type="number" step="any" className="input col-span-4 sm:col-span-2" {...f.register(`items.${i}.unitPrice`)}/>
          <input aria-label="Discount amount" placeholder="Discount" type="number" step="any" className="input col-span-3 sm:col-span-2" {...f.register(`items.${i}.discountAmount`)}/>
          <button type="button" aria-label="Remove item" disabled={fields.length === 1} className="col-span-1 text-slate-400 hover:text-red-600 disabled:opacity-30" onClick={() => remove(i)}><Trash2 size={18}/></button></div>)}
        <button type="button" className="btn-outline" onClick={() => append({ productId: '', description: '', quantity: 1, unitPrice: '', discountAmount: '' })}><Plus size={16}/>Add item</button></div>
      <div className="card grid gap-4 sm:grid-cols-2">
        <SelectField id="customerType" label="Customer type" options={[['WALK_IN', 'Walk-in customer'], ['ONLINE', 'Online customer']]} {...f.register('customerType')}/>
        <TextField id="saleDate" label="Sale date" type="date" error={er.saleDate?.message} {...f.register('saleDate')}/>
        <TextField id="taxRate" label="Tax rate % (optional)" type="number" step="any" hint={b.taxInclusive ? 'Your settings say prices include tax, but tax is currently added on top. Use 0 if prices already include it.' : undefined} error={er.taxRate?.message} {...f.register('taxRate')}/>
        <SelectField id="paymentMethod" label="Payment method" options={METHODS} {...f.register('paymentMethod')}/>
        <TextField id="amountPaid" label="Amount paid" type="number" step="any" hint="Leave blank if paid in full." error={er.amountPaid?.message} {...f.register('amountPaid')}/>
        <TextField id="reference" label="Transaction reference (optional)" {...f.register('reference')}/><TextField id="notes" label="Notes (optional)" {...f.register('notes')}/></div>
      <div className="card ml-auto max-w-sm space-y-1 text-sm"><div className="flex justify-between"><span>Subtotal</span><span>{M(t.subtotal)}</span></div><div className="flex justify-between"><span>Discount</span><span>- {M(t.discount)}</span></div>
        <div className="flex justify-between"><span>Tax</span><span>{M(t.tax)}</span></div><div className="flex justify-between border-t border-gold pt-2 text-base font-bold text-navy"><span>Total ({b.currency})</span><span>{M(t.total)}</span></div>
        {t.invalid && <p className="text-xs text-red-600">A discount is larger than its line amount.</p>}</div>
      <Alert>{error}</Alert>
      <button className="btn-gold" disabled={f.formState.isSubmitting}>{f.formState.isSubmitting ? 'Saving…' : 'Save sale'}</button></form></div>
}

export function SaleDetail() {
  const { id } = useParams(), { business: b } = useAuth(), { data, loading, error, reload } = useFetch(`/sales/${id}`)
  const [panel, setPanel] = useState(''), [val, setVal] = useState({ amount: '', method: 'CASH', reason: '' }), [err, setErr] = useState(''), [busy, setBusy] = useState(false)
  if (loading) return <Loading/>; if (error) return <ErrorBox message={error} onRetry={reload}/>
  const s = data.sale, M = v => formatMoney(v, s.currency), bal = Number(s.total) - Number(s.amountPaid), cancelled = s.status === 'CANCELLED'
  const act = async (fn) => { setBusy(true); setErr(''); try { await fn(); setPanel(''); setVal({ amount: '', method: 'CASH', reason: '' }); await reload() } catch (e) { setErr(apiError(e)) } finally { setBusy(false) } }
  const receipt = () => { const lines = s.items.map(i => ({ id: i.id, description: i.description, qty: Number(i.quantity), price: Number(i.unitPrice), total: Number(i.quantity) * Number(i.unitPrice) }))
    const d = { businessName: b.name, businessAddress: b.address || '', businessPhone: b.phone || '', businessEmail: b.email || '', customerName: s.customer?.name || (s.customerType === 'ONLINE' ? 'Online customer' : 'Walk-in customer'), number: s.number, issueDate: dateInput(s.saleDate, b.timezone), currency: s.currency,
      taxName: b.taxName || 'Tax', taxRate: Number(s.taxAmount) > 0 ? (Number(s.taxAmount) / (Number(s.total) - Number(s.taxAmount)) * 100).toFixed(2) : 0, notes: s.notes || '', paymentMethod: METHOD_LABEL[s.payments[0]?.method] || '', reference: s.payments[0]?.reference || '', amountPaid: s.amountPaid }
    buildPdf({ meta: META.receipt, d, t: { lines, subtotal: Number(s.subtotal), discount: Number(s.discountAmount), tax: Number(s.taxAmount), total: Number(s.total) } }).save(`Receipt-${s.number}.pdf`); track('receipt-generator', 'download') }
  return <div><PageHeader title={`Sale ${s.number}`}><button className="btn-outline" onClick={receipt}><Download size={16}/>Receipt PDF</button>
    {!cancelled && <button className="btn-outline" onClick={() => setPanel(panel === 'cancel' ? '' : 'cancel')}><Ban size={16}/>Cancel sale</button>}</PageHeader>
    <div className="card space-y-1 text-sm"><div className="flex flex-wrap gap-x-6 gap-y-1"><span>{fmtDate(s.saleDate, b.timezone)}</span><span>{s.customer?.name || (s.customerType === 'ONLINE' ? 'Online customer' : 'Walk-in customer')}</span>{cancelled ? <Badge tone="red">Cancelled</Badge> : bal <= 0 ? <Badge tone="green">Paid</Badge> : <Badge tone="amber">Balance {M(bal)}</Badge>}</div>
      {cancelled && <p className="text-red-700">Reason: {s.cancelReason}</p>}</div>
    <div className="mt-4"><Table head={['Item', 'Qty', 'Price', 'Discount', 'Total']}>{s.items.map(i => <tr key={i.id}><td className="px-4 py-3">{i.description}</td><td className="px-4 py-3">{Number(i.quantity)}</td><td className="px-4 py-3">{M(i.unitPrice)}</td><td className="px-4 py-3">{M(i.discountAmount)}</td><td className="px-4 py-3">{M(i.lineTotal)}</td></tr>)}</Table></div>
    <div className="card ml-auto mt-4 max-w-sm space-y-1 text-sm"><div className="flex justify-between"><span>Subtotal</span><span>{M(s.subtotal)}</span></div><div className="flex justify-between"><span>Discount</span><span>- {M(s.discountAmount)}</span></div><div className="flex justify-between"><span>Tax</span><span>{M(s.taxAmount)}</span></div>
      <div className="flex justify-between border-t border-gold pt-2 font-bold text-navy"><span>Total</span><span>{M(s.total)}</span></div><div className="flex justify-between"><span>Paid</span><span>{M(s.amountPaid)}</span></div></div>
    <h2 className="mb-2 mt-8 text-lg">Payments</h2>
    {s.payments.length ? <Table head={['Date', 'Method', 'Reference', 'Amount']}>{s.payments.map(p => <tr key={p.id} className={p.voidedAt ? 'text-slate-400 line-through' : ''}><td className="px-4 py-3">{fmtDate(p.paidAt, b.timezone)}</td><td className="px-4 py-3">{METHOD_LABEL[p.method]}</td><td className="px-4 py-3">{p.reference || '—'}</td><td className="px-4 py-3">{M(p.amount)}{p.voidedAt && ' (voided)'}</td></tr>)}</Table> : <p className="text-sm text-slate-500">No payments recorded.</p>}
    {!cancelled && bal > 0 && <button className="btn-primary mt-4" onClick={() => setPanel(panel === 'pay' ? '' : 'pay')}>Record payment</button>}
    {panel === 'pay' && <form className="card mt-4 grid gap-3 sm:grid-cols-3" onSubmit={e => { e.preventDefault(); act(() => api.post(`/sales/${id}/payments`, { amount: val.amount, method: val.method })) }}>
      <input className="input" type="number" step="any" min="0" max={bal} required placeholder={`Up to ${M(bal)}`} aria-label="Amount" value={val.amount} onChange={e => setVal({ ...val, amount: e.target.value })}/>
      <select className="input" aria-label="Method" value={val.method} onChange={e => setVal({ ...val, method: e.target.value })}>{METHODS.map(([k, l]) => <option key={k} value={k}>{l}</option>)}</select><button className="btn-gold" disabled={busy}>Save payment</button></form>}
    {panel === 'cancel' && <form className="card mt-4 space-y-3" onSubmit={e => { e.preventDefault(); act(() => api.post(`/sales/${id}/cancel`, { reason: val.reason })) }}>
      <p className="text-sm">Cancelling keeps the record, voids its payments and returns tracked stock. This cannot be undone.</p>
      <input className="input" required minLength={3} placeholder="Reason for cancelling" aria-label="Reason" value={val.reason} onChange={e => setVal({ ...val, reason: e.target.value })}/><button className="btn-primary" disabled={busy}>Confirm cancellation</button></form>}
    <div className="mt-4"><Alert>{err}</Alert></div></div>
}
