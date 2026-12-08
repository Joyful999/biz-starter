import { useState } from 'react'
import { Download, FileSpreadsheet } from 'lucide-react'
import { useAuth } from '../../context/AuthContext.jsx'; import { useFetch } from '../../hooks/useFetch.js'; import { api, apiError } from '../../services/api.js'
import { Loading, ErrorBox, Stat, Table, Empty } from '../../components/common/ui.jsx'
import { Alert } from '../../components/forms/Field.jsx'
import { formatMoney } from '../../utils/calculators.js'; import { fmtDate } from '../../utils/sales.js'; import { buildReportPdf } from '../../utils/reportPdf.js'
const TYPES = [['sales', 'Sales'], ['expenses', 'Expenses'], ['profit-loss', 'Estimated profit & loss'], ['payments', 'Payment summary'], ['customers', 'Customer activity'], ['inventory', 'Inventory'], ['outstanding', 'Outstanding invoices']]
const RANGES = [['today', 'Today'], ['week', 'This week'], ['month', 'This month'], ['year', 'This year'], ['custom', 'Custom']], NO_RANGE = ['inventory', 'outstanding'], SHOW = 500

export default function ReportsPage() {
  const { business: b } = useAuth(), [type, setType] = useState('sales'), [range, setRange] = useState('month'), [c, setC] = useState({ from: '', to: '' }), [msg, setMsg] = useState({ err: '', busy: '' })
  const usesRange = !NO_RANGE.includes(type), ready = !usesRange || range !== 'custom' || (c.from && c.to && c.to >= c.from)
  const params = usesRange ? { range, ...(range === 'custom' && c) } : {}, { data: rep, loading, error, reload } = useFetch(ready ? `/reports/${type}` : null, params)
  const period = rep?.range ? `${fmtDate(rep.range.start, b.timezone)} – ${fmtDate(new Date(new Date(rep.range.end) - 1), b.timezone)}` : 'Current snapshot'
  const M = v => formatMoney(Number(v), rep.currency)
  const fmt = (v, t) => v === '' || v == null ? '—' : t === 'money' ? M(v) : t === 'date' ? fmtDate(v, b.timezone) : t === 'percent' ? `${v}%` : t === 'number' ? Number(v).toLocaleString() : String(v)
  const csv = async () => { setMsg({ err: '', busy: 'csv' }); try { const r = await api.get('/reports/export', { params: { type, ...params }, responseType: 'blob' }); const a = document.createElement('a'); a.href = URL.createObjectURL(r.data); a.download = `bizstarter-${type}.csv`; a.click(); URL.revokeObjectURL(a.href); setMsg({ err: '', busy: '' }) } catch (e) { setMsg({ err: e?.response?.data instanceof Blob ? 'Export failed. Please try again.' : apiError(e), busy: '' }) } }
  const pdf = () => buildReportPdf(rep, b, period).save(`${rep.title.replace(/\s+/g, '-')}.pdf`)
  return <div><h1 className="text-2xl md:text-3xl">Reports</h1>
    <div className="mt-4 flex flex-wrap gap-2" role="tablist" aria-label="Report type">{TYPES.map(([k, l]) => <button key={k} role="tab" aria-selected={type === k} className={type === k ? 'btn-primary' : 'btn-outline'} onClick={() => setType(k)}>{l}</button>)}</div>
    {usesRange && <div className="mt-4 flex flex-wrap items-center gap-2" role="group" aria-label="Date range">{RANGES.map(([k, l]) => <button key={k} aria-pressed={range === k} className={range === k ? 'btn-gold' : 'btn-outline'} onClick={() => setRange(k)}>{l}</button>)}
      {range === 'custom' && <><input type="date" className="input w-40" aria-label="From" value={c.from} onChange={e => setC({ ...c, from: e.target.value })}/><input type="date" className="input w-40" aria-label="To" value={c.to} onChange={e => setC({ ...c, to: e.target.value })}/></>}</div>}
    {!ready ? <p className="mt-6 text-sm text-slate-600">Choose a start and end date.</p> : loading ? <Loading/> : error ? <ErrorBox message={error} onRetry={reload}/> : <>
      <div className="mt-6 flex flex-wrap items-center justify-between gap-3"><div><h2 className="text-xl">{rep.title}</h2><p className="text-sm text-slate-500">{period} · {rep.currency} · time zone {b.timezone}</p></div>
        <div className="flex gap-2"><button className="btn-outline" onClick={csv} disabled={!!msg.busy}><FileSpreadsheet size={16}/>{msg.busy ? 'Exporting…' : 'Export CSV'}</button><button className="btn-outline" onClick={pdf}><Download size={16}/>Export PDF</button></div></div>
      <div className="mt-3"><Alert>{msg.err}</Alert></div>
      <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">{rep.summary.map(s => <Stat key={s.label} label={s.label} value={fmt(s.value, s.type)}/>)}</div>
      {rep.breakdown?.rows.length > 0 && <div className="card mt-6 max-w-md"><h3 className="text-base">{rep.breakdown.title}</h3><ul className="mt-2 divide-y divide-slate-100 text-sm">{rep.breakdown.rows.map(r => <li key={r.label} className="flex justify-between py-2"><span>{r.label}</span><span>{M(r.value)}</span></li>)}</ul></div>}
      <div className="mt-6">{rep.rows.length === 0 ? <Empty title="No records for this period">Try a different date range, or record some activity first.</Empty> : <>
        <Table head={rep.columns.map(c => c.label)}>{rep.rows.slice(0, SHOW).map((r, i) => <tr key={i} className={r.bold ? 'bg-slate-50 font-semibold' : ''}>{rep.columns.map(c => <td key={c.key} className={`px-4 py-3 ${c.type === 'money' || c.type === 'number' ? 'text-right' : ''}`}>{fmt(r[c.key], c.type)}</td>)}</tr>)}</Table>
        {rep.rows.length > SHOW && <p className="mt-2 text-xs text-slate-500">Showing the first {SHOW} of {rep.rows.length} rows. Export to get everything.</p>}</>}</div>
      {(rep.note || rep.truncated) && <p className="mt-4 text-xs text-slate-500">{rep.truncated && 'Only the first 5,000 rows are included. '}{rep.note}</p>}</>}</div>
}
