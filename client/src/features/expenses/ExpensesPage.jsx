import { useState } from 'react'
import { useForm } from 'react-hook-form'; import { zodResolver } from '@hookform/resolvers/zod'; import { z } from 'zod'
import { Plus, Pencil, Undo2 } from 'lucide-react'
import { useAuth } from '../../context/AuthContext.jsx'; import { useFetch } from '../../hooks/useFetch.js'; import { api, apiError } from '../../services/api.js'
import { PageHeader, Empty, Loading, ErrorBox, Badge, Pager, Table, Stat } from '../../components/common/ui.jsx'
import { TextField, SelectField, Alert } from '../../components/forms/Field.jsx'
import { formatMoney } from '../../utils/calculators.js'; import { fmtDate, dateInput, METHODS } from '../../utils/sales.js'
const schema = z.object({ description: z.string().trim().min(2, 'Enter a description'), amount: z.coerce.number({ invalid_type_error: 'Enter an amount' }).positive('Must be above 0'), categoryId: z.string().optional(),
  paymentMethod: z.enum(['CASH', 'BANK_TRANSFER', 'CARD', 'OTHER']), expenseDate: z.string().min(1, 'Pick a date'), notes: z.string().max(1000).optional() })
const today = () => new Date().toLocaleDateString('en-CA')

function ExpenseForm({ categories, editing, onDone, onCancel }) {
  const [error, setError] = useState(''), { business: biz } = useAuth()
  const f = useForm({ resolver: zodResolver(schema), defaultValues: editing ? { description: editing.description, amount: editing.amount, categoryId: editing.categoryId || '', paymentMethod: editing.paymentMethod, expenseDate: dateInput(editing.expenseDate, biz.timezone), notes: editing.notes || '' } : { paymentMethod: 'CASH', expenseDate: today(), categoryId: '' } })
  const e = f.formState.errors
  const submit = async v => { setError(''); const body = Object.fromEntries(Object.entries(v).filter(([, x]) => x !== '' && x !== undefined))
    try { editing ? await api.patch(`/expenses/${editing.id}`, body) : await api.post('/expenses', body); onDone() } catch (x) { setError(apiError(x)) } }
  return <form onSubmit={f.handleSubmit(submit)} className="card mb-6 grid gap-4 sm:grid-cols-2" noValidate>
    <h2 className="text-lg sm:col-span-2">{editing ? 'Edit expense' : 'New expense'}</h2>
    <TextField id="description" label="Description *" error={e.description?.message} {...f.register('description')}/><TextField id="amount" label="Amount *" type="number" step="any" error={e.amount?.message} {...f.register('amount')}/>
    <SelectField id="categoryId" label="Category" options={[['', 'Uncategorised'], ...categories.map(c => [c.id, c.name])]} {...f.register('categoryId')}/>
    <SelectField id="paymentMethod" label="Payment method" options={METHODS} {...f.register('paymentMethod')}/><TextField id="expenseDate" label="Date" type="date" error={e.expenseDate?.message} {...f.register('expenseDate')}/><TextField id="notes" label="Notes" {...f.register('notes')}/>
    <div className="sm:col-span-2"><Alert>{error}</Alert></div>
    <div className="flex gap-2 sm:col-span-2"><button className="btn-gold" disabled={f.formState.isSubmitting}>{f.formState.isSubmitting ? 'Saving…' : 'Save expense'}</button><button type="button" className="btn-outline" onClick={onCancel}>Cancel</button></div></form>
}

export default function ExpensesPage() {
  const { business: b } = useAuth(), [f, setF] = useState({ q: '', categoryId: '', from: '', to: '' }), [applied, setApplied] = useState({}), [page, setPage] = useState(1)
  const [form, setForm] = useState(null), [rev, setRev] = useState({ id: null, reason: '' }), [err, setErr] = useState(''), [newCat, setNewCat] = useState('')
  const cats = useFetch('/expense-categories'), { data, loading, error, reload } = useFetch('/expenses', { ...Object.fromEntries(Object.entries(applied).filter(([, v]) => v)), page })
  const set = k => e => setF({ ...f, [k]: e.target.value }), categories = cats.data?.categories || []
  const doReverse = async e => { e.preventDefault(); setErr(''); try { await api.delete(`/expenses/${rev.id}`, { data: { reason: rev.reason } }); setRev({ id: null, reason: '' }); reload() } catch (x) { setErr(apiError(x)) } }
  const addCat = async e => { e.preventDefault(); setErr(''); try { await api.post('/expense-categories', { name: newCat }); setNewCat(''); cats.reload() } catch (x) { setErr(apiError(x)) } }
  return <div><PageHeader title="Expenses">{!form && <button className="btn-gold" onClick={() => setForm({})}><Plus size={16}/>New expense</button>}</PageHeader>
    {form && <ExpenseForm categories={categories} editing={form.id ? form : null} onCancel={() => setForm(null)} onDone={() => { setForm(null); reload() }}/>}
    <form className="card mb-4 grid gap-3 sm:grid-cols-5" onSubmit={e => { e.preventDefault(); setPage(1); setApplied(f) }}>
      <input className="input sm:col-span-2" placeholder="Search description or notes" aria-label="Search expenses" value={f.q} onChange={set('q')}/>
      <select className="input" aria-label="Category" value={f.categoryId} onChange={set('categoryId')}><option value="">All categories</option>{categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}</select>
      <input type="date" className="input" aria-label="From date" value={f.from} onChange={set('from')}/><input type="date" className="input" aria-label="To date" value={f.to} onChange={set('to')}/>
      <button className="btn-primary sm:col-span-5 sm:w-32">Apply filters</button></form>
    <Alert>{err}</Alert>
    {loading ? <Loading/> : error ? <ErrorBox message={error} onRetry={reload}/> : <>
      <div className="mb-4 max-w-xs"><Stat label="Total for current filters" value={formatMoney(data.summary.total, b.currency)} hint="Reversed expenses are excluded"/></div>
      {!data.expenses.length ? <Empty title="No expenses found">{Object.values(applied).some(Boolean) ? 'Try different filters.' : 'Record an expense to see it here and in your dashboard.'}</Empty>
        : <><Table head={['Date', 'Description', 'Category', 'Method', 'Amount', '']}>{data.expenses.map(x => <tr key={x.id} className={x.reversedAt ? 'text-slate-400' : ''}>
            <td className="px-4 py-3">{fmtDate(x.expenseDate, b.timezone)}</td><td className="px-4 py-3">{x.description}{x.reversedAt && <> <Badge tone="red">Reversed</Badge></>}</td><td className="px-4 py-3">{x.category?.name || '—'}</td>
            <td className="px-4 py-3">{METHODS.find(m => m[0] === x.paymentMethod)?.[1]}</td><td className="px-4 py-3">{formatMoney(x.amount, x.currency)}</td>
            <td className="px-4 py-3 text-right">{!x.reversedAt && <><button aria-label="Edit expense" className="mr-2 text-slate-500 hover:text-navy" onClick={() => setForm(x)}><Pencil size={16}/></button><button aria-label="Reverse expense" className="text-slate-500 hover:text-red-600" onClick={() => setRev({ id: x.id, reason: '' })}><Undo2 size={16}/></button></>}</td></tr>)}</Table>
          <Pager p={data.pagination} onPage={setPage}/></>}</>}
    {rev.id && <form onSubmit={doReverse} className="card mt-4 flex flex-wrap gap-3"><input className="input flex-1" required minLength={3} placeholder="Reason for reversing" aria-label="Reason" value={rev.reason} onChange={e => setRev({ ...rev, reason: e.target.value })}/><button className="btn-primary">Reverse expense</button><button type="button" className="btn-outline" onClick={() => setRev({ id: null, reason: '' })}>Cancel</button></form>}
    <form onSubmit={addCat} className="mt-8 flex max-w-md gap-2"><input className="input" required minLength={2} placeholder="New custom category" aria-label="New category" value={newCat} onChange={e => setNewCat(e.target.value)}/><button className="btn-outline">Add category</button></form></div>
}
