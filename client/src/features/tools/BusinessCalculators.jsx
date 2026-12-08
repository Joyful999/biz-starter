import { useEffect, useMemo, useState } from 'react'
import { Link, Navigate, useParams } from 'react-router-dom'
import { ArrowRight, Calculator, Search, Sparkles } from 'lucide-react'
import { TOOLS } from './toolsConfig.js'
import CalculatorPage from './CalculatorPage.jsx'
import { track } from '../../utils/analytics.js'

const calculators = TOOLS.filter(tool => (tool.fields || tool.modes) && !tool.doc)

export function CalculatorDirectory() {
  const [query, setQuery] = useState('')
  const visible = useMemo(() => {
    const term = query.trim().toLocaleLowerCase()
    return term ? calculators.filter(tool => `${tool.title} ${tool.desc}`.toLocaleLowerCase().includes(term)) : calculators
  }, [query])

  return <section>
    <div className="relative isolate overflow-hidden rounded-[1.75rem] bg-gradient-to-br from-navy to-[#1b4260] px-6 py-8 text-white md:px-10 md:py-10">
      <div aria-hidden="true" className="motion-pulse absolute -right-10 -top-20 -z-10 h-64 w-64 rounded-full bg-gold/15 blur-2xl"/>
      <div className="motion-rise relative">
        <p className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[.18em] text-gold"><Sparkles size={14}/> Business toolkit</p>
        <h1 className="mt-3 text-3xl text-white md:text-4xl">Business calculators</h1>
        <p className="mt-2 max-w-2xl leading-7 text-slate-300">Quickly estimate profit, pricing, VAT, discounts and break-even points. Choose a calculator to get started.</p>
        <label className="mt-6 flex max-w-xl items-center gap-3 rounded-xl bg-white px-4 text-slate-500 shadow-lg focus-within:ring-4 focus-within:ring-gold/30">
          <Search size={18} className="shrink-0 text-gold-dark"/>
          <span className="sr-only">Search calculators</span>
          <input aria-label="Search calculators" type="search" value={query} onChange={e => setQuery(e.target.value)} placeholder="Search calculators..." className="min-w-0 flex-1 border-0 bg-transparent py-3 text-sm text-navy outline-none placeholder:text-slate-400 focus:ring-0"/>
          {query && <button type="button" onClick={() => setQuery('')} className="text-sm font-semibold text-navy hover:text-gold-dark">Clear</button>}
        </label>
      </div>
    </div>
    <div className="mt-6 flex items-center justify-between"><p aria-live="polite" className="text-sm font-medium text-slate-600">{visible.length} {visible.length === 1 ? 'calculator' : 'calculators'} available</p><Link to="/app" className="text-sm font-semibold text-navy hover:text-gold-dark">Back to dashboard</Link></div>
    {visible.length ? <div className="mt-4 grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
      {visible.map((tool, i) => <Link key={tool.slug} to={`/app/tools/${tool.slug}`} className={`card card-interactive motion-rise ${['motion-delay-1', 'motion-delay-2', 'motion-delay-3', 'motion-delay-4', 'motion-delay-5'][Math.min(i, 4)]} group`}>
        <span className="flex items-center justify-between"><span className="grid h-11 w-11 place-items-center rounded-xl bg-gold/15 text-gold-dark transition-colors group-hover:bg-gold group-hover:text-white"><Calculator size={20}/></span><ArrowRight size={17} className="text-slate-400 transition group-hover:translate-x-1 group-hover:text-gold-dark"/></span>
        <h2 className="mt-4 text-lg">{tool.title}</h2><p className="mt-1 text-sm leading-6 text-slate-600">{tool.desc}</p>
      </Link>)}
    </div> : <div className="mt-4 rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-12 text-center"><h2 className="text-lg">No calculators found</h2><p className="mt-1 text-sm text-slate-600">Try a different search term.</p><button className="btn-outline mt-4" onClick={() => setQuery('')}>Clear search</button></div>}
  </section>
}

export function BusinessCalculator() {
  const { slug } = useParams()
  const tool = calculators.find(item => item.slug === slug)
  useEffect(() => { if (tool) track(slug, 'view') }, [slug])
  if (!tool) return <Navigate to="/app/tools" replace/>
  return <div>
    <Link to="/app/tools" className="mb-2 inline-flex items-center gap-2 text-sm font-semibold text-slate-600 transition hover:text-navy"><ArrowRight size={15} className="rotate-180"/> All calculators</Link>
    <CalculatorPage tool={tool} dashboard/>
  </div>
}
