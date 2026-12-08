import { useState } from 'react'
import { useForm } from 'react-hook-form'; import { zodResolver } from '@hookform/resolvers/zod'; import { z } from 'zod'
import { Plus, Pencil, Trash2, SlidersHorizontal } from 'lucide-react'
import { useAuth } from '../../context/AuthContext.jsx'; import { useFetch } from '../../hooks/useFetch.js'; import { api, apiError } from '../../services/api.js'
import { PageHeader, Empty, Loading, ErrorBox, Badge, Pager, Table, Stat } from '../../components/common/ui.jsx'
import { TextField, SelectField, Alert } from '../../components/forms/Field.jsx'
import { formatMoney } from '../../utils/calculators.js'; import { fmtDate } from '../../utils/sales.js'
const num = (msg = 'Enter a number') => z.coerce.number({ invalid_type_error: msg }).min(0, 'Cannot be negative')
const schema = z.object({ name: z.string().trim().min(1, 'Enter a name'), sku: z.string().max(60).optional(), category: z.string().max(80).optional(), description: z.string().max(1000).optional(),
  costPrice: num(), sellingPrice: num(), stockQty: num().optional().or(z.literal('')), lowStockThreshold: num().optional().or(z.literal('')), trackInventory: z.boolean(), isActive: z.boolean() })
const MOVE = { INITIAL: 'Opening stock', SALE: 'Sale', SALE_REVERSAL: 'Sale reversal', ADJUSTMENT_IN: 'Stock added', ADJUSTMENT_OUT: 'Stock removed' }

function ProductForm({ editing, onDone, onCancel }) {
  const [error, setError] = useState('')
  const f = useForm({ resolver: zodResolver(schema), defaultValues: editing ? { name: editing.name, sku: editing.sku || '', category: editing.category || '', description: editing.description || '', costPrice: editing.costPrice, sellingPrice: editing.sellingPrice, lowStockThreshold: editing.lowStockThreshold, trackInventory: editing.trackInventory, isActive: editing.isActive } : { costPrice: 0, sellingPrice: 0, stockQty: 0, lowStockThreshold: 0, trackInventory: true, isActive: true } })
  const e = f.formState.errors, track = f.watch('trackInventory')
  const submit = async v => { setError(''); const body = { ...v }; if (editing) delete body.stockQty; for (const k of ['stockQty', 'lowStockThreshold']) if (body[k] === '') delete body[k]
    try { editing ? await api.patch(`/products/${editing.id}`, body) : await api.post('/products', body); onDone() } catch (x) { setError(apiError(x)) } }
  return <form onSubmit={f.handleSubmit(submit)} className="card mb-6 grid gap-4 sm:grid-cols-2" noValidate><h2 className="text-lg sm:col-span-2">{editing ? 'Edit product' : 'New product'}</h2>
    <TextField id="name" label="Name *" error={e.name?.message} {...f.register('name')}/><TextField id="sku" label="SKU" {...f.register('sku')}/><TextField id="category" label="Category" {...f.register('category')}/><TextField id="description" label="Description" {...f.register('description')}/>
    <TextField id="costPrice" label="Cost price" type="number" step="any" error={e.costPrice?.message} {...f.register('costPrice')}/><TextField id="sellingPrice" label="Selling price" type="number" step="any" error={e.sellingPrice?.message} {...f.register('sellingPrice')}/>
    {track && <>{!editing && <TextField id="stockQty" label="Opening stock" type="number" step="any" error={e.stockQty?.message} {...f.register('stockQty')}/>}<TextField id="lowStockThreshold" label="Low-stock alert level" type="number" step="any" error={e.lowStockThreshold?.message} {...f.register('lowStockThreshold')}/></>}
    <label className="flex items-center gap-2 text-sm"><input type="checkbox" {...f.register('trackInventory')}/>Track stock for this product</label><label className="flex items-center gap-2 text-sm"><input type="checkbox" {...f.register('isActive')}/>Active (available for sale)</label>
    <div className="sm:col-span-2"><Alert>{error}</Alert></div>
    <div className="flex gap-2 sm:col-span-2"><button className="btn-gold" disabled={f.formState.isSubmitting}>{f.formState.isSubmitting ? 'Saving…' : 'Save product'}</button><button type="button" className="btn-outline" onClick={onCancel}>Cancel</button></div></form>
}

function Movements() {
  const { business: b } = useAuth(), [page, setPage] = useState(1), { data, loading, error, reload } = useFetch('/stock-movements', { page })
  if (loading) return <Loading/>; if (error) return <ErrorBox message={error} onRetry={reload}/>
  if (!data.movements.length) return <Empty title="No stock movements yet">Movements appear when you add stock, adjust it or make sales of tracked products.</Empty>
  return <><Table head={['Date', 'Product', 'Type', 'Change', 'Balance', 'Reason']}>{data.movements.map(m => <tr key={m.id}><td className="px-4 py-3">{fmtDate(m.createdAt, b.timezone)}</td><td className="px-4 py-3">{m.product.name}</td><td className="px-4 py-3">{MOVE[m.type]}</td>
    <td className={`px-4 py-3 ${Number(m.quantityChange) < 0 ? 'text-red-600' : 'text-green-700'}`}>{Number(m.quantityChange) > 0 ? '+' : ''}{Number(m.quantityChange)}</td><td className="px-4 py-3">{Number(m.balanceAfter)}</td><td className="px-4 py-3">{m.reason || '—'}</td></tr>)}</Table><Pager p={data.pagination} onPage={setPage}/></>
}

export default function InventoryPage() {
  const { business: b } = useAuth(), [view, setView] = useState('products'), [form, setForm] = useState(null), [adj, setAdj] = useState(null), [err, setErr] = useState('')
  const [f, setF] = useState({ q: '', category: '', status: 'all', lowStock: 'false' }), [applied, setApplied] = useState({}), [page, setPage] = useState(1)
  const sum = useFetch('/products/summary'), { data, loading, error, reload } = useFetch('/products', { ...applied, page }), set = k => e => setF({ ...f, [k]: e.target.value }), M = v => formatMoney(v, b.currency)
  const refresh = () => { reload(); sum.reload() }
  const del = async p => { if (!window.confirm(`Delete "${p.name}"? Past sales keep their history.`)) return; setErr(''); try { await api.delete(`/products/${p.id}`); refresh() } catch (x) { setErr(apiError(x)) } }
  const doAdjust = async e => { e.preventDefault(); setErr(''); try { await api.post(`/products/${adj.id}/adjust-stock`, { type: adj.type, quantity: adj.quantity, reason: adj.reason }); setAdj(null); refresh() } catch (x) { setErr(apiError(x)) } }
  return <div><PageHeader title="Inventory">{!form && <button className="btn-gold" onClick={() => setForm({})}><Plus size={16}/>New product</button>}</PageHeader>
    {sum.data && <div className="mb-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4"><Stat label="Total products" value={sum.data.products}/><Stat label="Total stock units" value={sum.data.units}/><Stat label="Low-stock products" value={sum.data.lowStock}/><Stat label="Estimated inventory value" value={M(sum.data.inventoryValue)} hint="Stock × cost price"/></div>}
    {form && <ProductForm editing={form.id ? form : null} onCancel={() => setForm(null)} onDone={() => { setForm(null); refresh() }}/>}
    <div className="mb-4 flex gap-2" role="tablist">{[['products', 'Products'], ['movements', 'Stock movements']].map(([k, l]) => <button key={k} role="tab" aria-selected={view === k} className={view === k ? 'btn-primary' : 'btn-outline'} onClick={() => setView(k)}>{l}</button>)}</div>
    {view === 'movements' ? <Movements/> : <>
      <form className="card mb-4 grid gap-3 sm:grid-cols-5" onSubmit={e => { e.preventDefault(); setPage(1); setApplied(f) }}>
        <input className="input sm:col-span-2" placeholder="Search name or SKU" aria-label="Search products" value={f.q} onChange={set('q')}/>
        <select className="input" aria-label="Category" value={f.category} onChange={set('category')}><option value="">All categories</option>{(data?.categories || []).map(c => <option key={c}>{c}</option>)}</select>
        <select className="input" aria-label="Status" value={f.status} onChange={set('status')}><option value="all">All</option><option value="active">Active</option><option value="inactive">Inactive</option></select>
        <select className="input" aria-label="Stock level" value={f.lowStock} onChange={set('lowStock')}><option value="false">Any stock level</option><option value="true">Low stock only</option></select>
        <button className="btn-primary sm:col-span-5 sm:w-32">Apply filters</button></form>
      <Alert>{err}</Alert>
      {loading ? <Loading/> : error ? <ErrorBox message={error} onRetry={reload}/> : !data.products.length ? <Empty title="No products found">{Object.values(applied).some(v => v && v !== 'all' && v !== 'false') ? 'Try different filters.' : 'Add your first product to track stock and sell it faster.'}</Empty> : <>
        <Table head={['Product', 'SKU', 'Cost', 'Price', 'Stock', '']}>{data.products.map(p => <tr key={p.id} className={p.isActive ? '' : 'text-slate-400'}>
          <td className="px-4 py-3">{p.name}{!p.isActive && <> <Badge>Inactive</Badge></>}<div className="text-xs text-slate-500">{p.category}</div></td><td className="px-4 py-3">{p.sku || '—'}</td><td className="px-4 py-3">{M(p.costPrice)}</td><td className="px-4 py-3">{M(p.sellingPrice)}</td>
          <td className="px-4 py-3">{p.trackInventory ? <>{Number(p.stockQty)} {p.isLow && <Badge tone="amber">Low</Badge>}</> : <span className="text-xs">Not tracked</span>}</td>
          <td className="whitespace-nowrap px-4 py-3 text-right">{p.trackInventory && <button aria-label="Adjust stock" className="mr-2 text-slate-500 hover:text-navy" onClick={() => setAdj({ id: p.id, name: p.name, type: 'IN', quantity: '', reason: '' })}><SlidersHorizontal size={16}/></button>}
            <button aria-label="Edit product" className="mr-2 text-slate-500 hover:text-navy" onClick={() => setForm(p)}><Pencil size={16}/></button><button aria-label="Delete product" className="text-slate-500 hover:text-red-600" onClick={() => del(p)}><Trash2 size={16}/></button></td></tr>)}</Table>
        <Pager p={data.pagination} onPage={setPage}/></>}
      {adj && <form onSubmit={doAdjust} className="card mt-4 grid gap-3 sm:grid-cols-5"><p className="text-sm font-medium sm:col-span-5">Adjust stock: {adj.name}</p>
        <select className="input" aria-label="Direction" value={adj.type} onChange={e => setAdj({ ...adj, type: e.target.value })}><option value="IN">Add stock</option><option value="OUT">Remove stock</option></select>
        <input className="input" type="number" step="any" min="0" required placeholder="Quantity" aria-label="Quantity" value={adj.quantity} onChange={e => setAdj({ ...adj, quantity: e.target.value })}/>
        <input className="input sm:col-span-2" required minLength={3} placeholder="Reason (e.g. new delivery, damaged)" aria-label="Reason" value={adj.reason} onChange={e => setAdj({ ...adj, reason: e.target.value })}/>
        <div className="flex gap-2"><button className="btn-gold">Save</button><button type="button" className="btn-outline" onClick={() => setAdj(null)}>Cancel</button></div></form>}</>}</div>
}
