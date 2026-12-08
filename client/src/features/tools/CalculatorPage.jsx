import { useState } from 'react'
import { ArrowRight, BadgeCheck, Copy, RotateCcw, Sparkles } from 'lucide-react'
import { CURRENCIES } from '../../utils/calculators.js'
import { Link } from 'react-router-dom'

export default function CalculatorPage({ tool, dashboard = false }) {
  const modeNames = tool.modes ? Object.keys(tool.modes) : null
  const [mode, setMode] = useState(modeNames?.[0])
  const [currency, setCurrency] = useState('NGN')
  const [vals, setVals] = useState({})
  const [copied, setCopied] = useState(false)
  const def = tool.modes ? tool.modes[mode] : tool
  const neg = def.fields.some(f => !f.bool && Number(vals[f.k]) < 0)
  const hasInput = def.fields.some(f => !f.bool && vals[f.k] !== undefined && vals[f.k] !== '')
  const out = hasInput && !neg ? def.run(vals, currency) : null
  const error = neg ? 'Values cannot be negative.' : out?.error
  const rows = Array.isArray(out) ? out : null
  const copy = async () => { await navigator.clipboard.writeText(rows.map(r => r.join(': ')).join('\n')); setCopied(true); setTimeout(() => setCopied(false), 1500) }

  return (
    <section className="mx-auto max-w-7xl px-4 py-10 md:px-6 md:py-14">
      <div className="relative overflow-hidden rounded-[1.75rem] bg-gradient-to-br from-navy to-[#1b4260] px-6 py-8 text-white md:px-10 md:py-10">
        <div aria-hidden="true" className="motion-pulse absolute -right-10 -top-20 h-64 w-64 rounded-full bg-gold/10 blur-2xl"/>
        <div className="relative max-w-3xl motion-rise"><div className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3 py-1.5 text-xs font-semibold text-slate-200"><Sparkles size={14} className="text-gold"/> FREE · PRIVATE · INSTANT</div>
          <h1 className="mt-4 text-3xl text-white md:text-4xl">{tool.title}</h1><p className="mt-2 max-w-2xl leading-7 text-slate-300">{tool.seo}</p>
        </div>
      </div>
      <div className="mt-6 grid items-start gap-5 lg:grid-cols-[1.05fr_.95fr]">
        <div className="card space-y-5 border-slate-200/80 shadow-card md:p-7">
          <div className="flex items-center justify-between gap-3"><div><p className="text-xs font-bold uppercase tracking-widest text-gold-dark">Your inputs</p><h2 className="mt-1 text-lg">Add your figures</h2></div><span className="rounded-xl bg-gold/15 p-2.5 text-gold-dark"><Sparkles size={18}/></span></div>
          {modeNames && <div className="flex flex-wrap gap-2 rounded-2xl bg-slate-50 p-2">{modeNames.map(m => <button key={m} onClick={() => { setMode(m); setVals({}) }} aria-pressed={m === mode} className={`rounded-xl px-4 py-2 text-sm font-semibold transition ${m === mode ? 'bg-navy text-white shadow-sm' : 'text-slate-600 hover:bg-white hover:text-navy'}`}>{m}</button>)}</div>}
          <div className="grid gap-4 sm:grid-cols-2">
            <div className={def.fields.length % 2 ? 'sm:col-span-2' : ''}><label className="label" htmlFor="cur">Currency</label>
              <select id="cur" className="input" value={currency} onChange={e => setCurrency(e.target.value)}>{CURRENCIES.map(c => <option key={c}>{c}</option>)}</select></div>
            {def.fields.map(f => f.bool
              ? <label key={f.k} className="flex min-h-12 items-center gap-3 rounded-xl border border-slate-200 px-4 text-sm font-medium text-slate-700 transition hover:border-gold/50"><input className="h-4 w-4 accent-[#D6A84F]" type="checkbox" checked={!!vals[f.k]} onChange={e => setVals({ ...vals, [f.k]: e.target.checked })}/>{f.l}</label>
              : <div key={f.k}><label className="label" htmlFor={f.k}>{f.l}</label>
                  <input id={f.k} className="input" type="number" min="0" step="any" inputMode="decimal" placeholder="0.00" value={vals[f.k] ?? ''} onChange={e => setVals({ ...vals, [f.k]: e.target.value })}/></div>)}
          </div>
          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4"><p className="inline-flex items-center gap-2 text-xs text-slate-500"><BadgeCheck size={15} className="text-emerald-600"/> Your figures stay in this browser.</p>
            <button className="btn-outline px-4 py-2" onClick={() => setVals({})}><RotateCcw size={15}/>Reset fields</button></div>
        </div>
        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-card" aria-live="polite">
          <div className="flex items-center justify-between bg-slate-50 px-5 py-4"><div><p className="text-xs font-bold uppercase tracking-widest text-gold-dark">Live calculation</p><h2 className="mt-1 text-lg">Your results</h2></div><span className={`h-2.5 w-2.5 rounded-full ${rows ? 'animate-pulse bg-emerald-500' : 'bg-slate-300'}`} aria-label={rows ? 'Results updated' : 'Waiting for input'}/></div>
          <div className="p-5 md:p-6">
            {error && <p className="result-enter rounded-xl border border-red-100 bg-red-50 p-3 text-sm text-red-700">{error}</p>}
            {!error && !rows && <div className="py-7 text-center"><div className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-gold/15 text-gold-dark"><Sparkles size={23}/></div><p className="mt-4 font-semibold text-navy">Your answer appears here</p><p className="mx-auto mt-1 max-w-xs text-sm leading-6 text-slate-500">Enter your numbers and see your results update instantly.</p></div>}
            {rows && <div key={JSON.stringify(rows)} className="result-enter"><dl className="divide-y divide-slate-100">{rows.map(([k, v], i) => <div key={k} className={`flex items-center justify-between gap-4 py-3 ${i === rows.length - 1 ? 'mt-1 rounded-xl bg-gold/10 px-3' : ''}`}><dt className={`text-sm ${i === rows.length - 1 ? 'font-semibold text-navy' : 'text-slate-600'}`}>{k}</dt><dd className="text-right font-bold text-navy">{v}</dd></div>)}</dl>
              <button className="btn-gold mt-4 w-full" onClick={copy}><Copy size={16}/>{copied ? 'Copied to clipboard' : 'Copy results'}</button></div>}
          </div>
        </div>
      </div>
      {dashboard
        ? <div className="mt-5 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-gold/20 bg-gradient-to-r from-[#fffaf0] to-white px-5 py-4">
            <div><p className="font-semibold text-navy">Need another estimate?</p><p className="mt-1 text-sm text-slate-600">Explore the other calculators available in your workspace.</p></div><Link to="/app/tools" className="btn-outline shrink-0">All calculators <ArrowRight size={15}/></Link>
          </div>
        : <div className="mt-5 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-gold/20 bg-gradient-to-r from-[#fffaf0] to-white px-5 py-4">
            <div><p className="font-semibold text-navy">Ready to do more with BizStarter?</p><p className="mt-1 text-sm text-slate-600">Sign up to access more tools and keep your business organized.</p></div><Link to="/register" className="btn-outline shrink-0">Sign up free <ArrowRight size={15}/></Link>
          </div>}
    </section>
  )
}
