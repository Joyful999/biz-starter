import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ResponsiveContainer, LineChart, Line, XAxis, YAxis, Tooltip, Legend, CartesianGrid, BarChart, Bar } from 'recharts'
import { ArrowRight, Calculator, Plus, Sparkles } from 'lucide-react'
import { useAuth } from '../../context/AuthContext.jsx'; import { useFetch } from '../../hooks/useFetch.js'
import { Loading, ErrorBox, Empty, Stat } from '../../components/common/ui.jsx'
import { formatMoney } from '../../utils/calculators.js'; import { fmtDate, METHOD_LABEL } from '../../utils/sales.js'
import { TOOLS } from '../tools/toolsConfig.js'
const RANGES = [['today', 'Today'], ['week', 'This week'], ['month', 'This month'], ['year', 'This year'], ['custom', 'Custom']]

export default function Dashboard() {
  const { business: b, user } = useAuth(), [range, setRange] = useState('month'), [c, setC] = useState({ from: '', to: '' })
  const ready = range !== 'custom' || (c.from && c.to && c.to >= c.from)
  const { data, loading, error, reload } = useFetch(ready ? '/reports/dashboard' : null, { range, ...(range === 'custom' && c) })
  const M = v => formatMoney(v, b.currency)
  const firstName = user?.name?.trim().split(/\s+/)[0] || 'there'
  return <div>
    <section className="motion-rise relative isolate overflow-hidden rounded-[1.75rem] bg-gradient-to-br from-navy to-[#1b4260] px-5 py-6 text-white md:px-8 md:py-8">
      <div aria-hidden="true" className="motion-pulse absolute -right-12 -top-20 -z-10 h-64 w-64 rounded-full bg-gold/15 blur-3xl"/>
      <div className="relative flex flex-wrap items-center justify-between gap-5">
        <div><p className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[.18em] text-gold"><Sparkles size={14}/> Your business at a glance</p><h1 className="mt-2 text-3xl text-white md:text-4xl">Welcome back, {firstName}</h1><p className="mt-2 text-sm text-slate-300">{b.name} · Your workspace is ready when you are.</p></div>
        <div className="flex flex-wrap gap-2"><Link to="/app/sales/new" className="btn-gold"><Plus size={16}/>New sale</Link><Link to="/app/tools" className="inline-flex items-center justify-center gap-2 rounded-xl border border-white/20 bg-white/10 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-white/15"><Calculator size={16}/>Calculators</Link></div>
      </div>
    </section>
    <div className="mt-5 flex flex-wrap items-center gap-2 rounded-2xl border border-slate-200/80 bg-white p-3 shadow-sm" role="group" aria-label="Date range">{RANGES.map(([k, l]) => <button key={k} onClick={() => setRange(k)} className={range === k ? 'btn-primary' : 'btn-outline'} aria-pressed={range === k}>{l}</button>)}
      {range === 'custom' && <><input type="date" className="input w-40" aria-label="From" value={c.from} onChange={e => setC({ ...c, from: e.target.value })}/><input type="date" className="input w-40" aria-label="To" value={c.to} onChange={e => setC({ ...c, to: e.target.value })}/></>}</div>
    {!ready ? <p className="mt-6 text-sm text-slate-600">Choose a start and end date.</p> : loading ? <Loading/> : error ? <ErrorBox message={error} onRetry={reload}/> : <Body data={data} M={M} b={b}/>}</div>
}
function Body({ data: d, M, b }) {
  const empty = d.totals.salesCount === 0 && d.series.every(p => p.expenses === 0)
  const methods = d.byPaymentMethod.map(m => ({ name: METHOD_LABEL[m.method], amount: m.amount }))
  return <>
    <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-4"><Stat className="motion-rise motion-delay-1 card-interactive" label="Total sales" value={M(d.totals.sales)} hint={`${d.totals.salesCount} sales`}/><Stat className="motion-rise motion-delay-2 card-interactive" label="Total expenses" value={M(d.totals.expenses)}/>
      <Stat className="motion-rise motion-delay-3 card-interactive" label="Estimated profit" value={M(d.totals.estimatedProfit)} hint="Sales excl. tax minus expenses. An estimate, not a financial statement."/><Stat className="motion-rise motion-delay-4 card-interactive" label="Outstanding payments" value={M(d.totals.outstanding)} hint="Unpaid balances on all completed sales"/></div>
    {empty ? <div className="mt-6"><Empty title="Nothing recorded in this period">Record a <Link to="/app/sales/new" className="underline">sale</Link> or an <Link to="/app/expenses" className="underline">expense</Link> and your trends will appear here.</Empty></div> : <>
      <div className="mt-6 grid gap-6 lg:grid-cols-3"><div className="card motion-rise motion-delay-2 lg:col-span-2"><h2 className="text-lg">Sales, expenses and estimated profit</h2>
          <div className="mt-4 h-72"><ResponsiveContainer><LineChart data={d.series}><CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb"/><XAxis dataKey="key" tick={{ fontSize: 11 }}/><YAxis tick={{ fontSize: 11 }} width={70}/><Tooltip formatter={v => M(v)}/><Legend/>
            <Line type="monotone" dataKey="sales" name="Sales" stroke="#10243A" dot={false}/><Line type="monotone" dataKey="expenses" name="Expenses" stroke="#dc2626" dot={false}/><Line type="monotone" dataKey="profit" name="Est. profit" stroke="#D6A84F" dot={false}/></LineChart></ResponsiveContainer></div></div>
        <div className="card motion-rise motion-delay-3"><h2 className="text-lg">Payments by method</h2>{methods.length ? <div className="mt-4 h-72"><ResponsiveContainer><BarChart data={methods}><CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb"/><XAxis dataKey="name" tick={{ fontSize: 11 }}/><YAxis tick={{ fontSize: 11 }} width={70}/><Tooltip formatter={v => M(v)}/><Bar dataKey="amount" name="Received" fill="#D6A84F" radius={[6, 6, 0, 0]}/></BarChart></ResponsiveContainer></div> : <p className="mt-4 text-sm text-slate-500">No payments received in this period.</p>}</div></div></>}
    <section className="mt-7">
      <div className="flex flex-wrap items-end justify-between gap-3"><div><p className="text-xs font-bold uppercase tracking-widest text-gold-dark">Quick business tools</p><h2 className="mt-1 text-xl">Calculators for your next decision</h2><p className="mt-1 text-sm text-slate-600">Get a quick estimate without leaving your workspace.</p></div><Link to="/app/tools" className="inline-flex items-center gap-1 text-sm font-semibold text-navy transition hover:text-gold-dark">All calculators <ArrowRight size={15}/></Link></div>
      <div className="mt-4 grid gap-3 sm:grid-cols-2 xl:grid-cols-5">{TOOLS.filter(tool => (tool.fields || tool.modes) && !tool.doc).map((tool, i) => <Link key={tool.slug} to={`/app/tools/${tool.slug}`} className={`card card-interactive motion-rise ${['motion-delay-1', 'motion-delay-2', 'motion-delay-3', 'motion-delay-4', 'motion-delay-5'][i]} group p-4`}>
        <span className="grid h-10 w-10 place-items-center rounded-xl bg-gold/15 text-gold-dark transition-colors group-hover:bg-gold group-hover:text-white"><Calculator size={19}/></span><h3 className="mt-3 text-sm">{tool.title}</h3><span className="mt-1 inline-flex items-center gap-1 text-xs font-semibold text-slate-500 group-hover:text-navy">Open calculator <ArrowRight size={13} className="transition-transform group-hover:translate-x-1"/></span>
      </Link>)}</div>
    </section>
    <div className="mt-7 grid gap-6 lg:grid-cols-3">
      <List title="Recent sales" to="/app/sales" empty="No sales yet.">{d.recentSales.map(s => <li key={s.id} className="flex justify-between py-2"><Link className="underline" to={`/app/sales/${s.id}`}>{s.number}</Link><span>{M(s.total)}</span></li>)}</List>
      <List title="Recent expenses" to="/app/expenses" empty="No expenses yet.">{d.recentExpenses.map(e => <li key={e.id} className="flex justify-between py-2"><span className="truncate pr-2">{e.description} <span className="text-xs text-slate-400">{fmtDate(e.expenseDate, b.timezone)}</span></span><span>{M(e.amount)}</span></li>)}</List>
      <List title="Low-stock products" empty="No low-stock products.">{d.lowStock.map(p => <li key={p.id} className="flex justify-between py-2"><span>{p.name}</span><span>{p.stockQty} left</span></li>)}</List></div></>
}
const List = ({ title, to, empty, children }) => { const items = Array.isArray(children) ? children : [children]; const has = items.filter(Boolean).length > 0
  return <div className="card"><div className="flex justify-between"><h2 className="text-lg">{title}</h2>{to && <Link to={to} className="text-sm text-navy underline">View all</Link>}</div>{has ? <ul className="mt-2 divide-y divide-slate-100 text-sm">{children}</ul> : <p className="mt-3 text-sm text-slate-500">{empty}</p>}</div> }
