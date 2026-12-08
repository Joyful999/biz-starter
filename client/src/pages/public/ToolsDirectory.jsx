import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, Search, X } from 'lucide-react'
import { useUnpublished } from '../../features/tools/usePublishedTools.js'
import { TOOLS } from '../../features/tools/toolsConfig.js'
export default function ToolsDirectory() {
  const hidden = useUnpublished(), tools = TOOLS.filter(t => !hidden.includes(t.slug))
  const [query, setQuery] = useState('')
  const filtered = useMemo(() => {
    const term = query.trim().toLocaleLowerCase()
    return term ? tools.filter(t => `${t.title} ${t.desc}`.toLocaleLowerCase().includes(term)) : tools
  }, [query, tools])
  return (<section className="mx-auto max-w-7xl px-4 py-12 md:px-6 md:py-16">
    <div className="rounded-[1.75rem] bg-gradient-to-br from-navy to-[#183b5b] px-6 py-10 text-white md:px-10 md:py-12">
      <p className="text-sm font-bold uppercase tracking-widest text-gold">The BizStarter toolkit</p><h1 className="mt-2 text-3xl text-white md:text-4xl">Free business tools</h1>
      <p className="mt-2 max-w-xl text-slate-300">Straightforward calculators and document tools to help you make confident day-to-day decisions.</p>
      <div className="mt-6 flex max-w-xl items-center gap-3 rounded-xl border border-white/15 bg-white px-4 text-slate-500 shadow-lg focus-within:ring-4 focus-within:ring-gold/30">
        <Search size={19} className="shrink-0 text-gold-dark"/>
        <input aria-label="Search business tools" value={query} onChange={e => setQuery(e.target.value)} type="search" placeholder="Search calculators and tools..." className="min-w-0 flex-1 border-0 bg-transparent py-3 text-sm text-navy outline-none placeholder:text-slate-400 focus:ring-0"/>
        {query && <button type="button" aria-label="Clear search" onClick={() => setQuery('')} className="rounded-lg p-1 transition hover:bg-slate-100"><X size={17}/></button>}
      </div>
    </div>
    <div className="mt-8 flex items-center justify-between gap-4"><p aria-live="polite" className="text-sm font-medium text-slate-600">{filtered.length} {filtered.length === 1 ? 'tool' : 'tools'} available <span className="text-slate-400">· No account required</span></p></div>
    {filtered.length ? <div className="mt-4 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">{filtered.map(t => <Link key={t.slug} to={`/tools/${t.slug}`} className="card card-interactive group">
      <span className="flex items-center justify-between"><span className="grid h-11 w-11 place-items-center rounded-xl bg-gold/15 text-gold-dark transition-colors group-hover:bg-gold group-hover:text-white"><Search size={19}/></span><ArrowRight size={17} className="text-slate-400 transition group-hover:translate-x-1 group-hover:text-gold-dark"/></span>
      <h2 className="mt-4 text-lg">{t.title}</h2><p className="mt-1 text-sm leading-6 text-slate-600">{t.desc}</p></Link>)}</div>
      : <div className="mt-4 rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-12 text-center"><h2 className="text-lg">No tools found</h2><p className="mt-1 text-sm text-slate-600">Try a different search, or clear the search to see every tool.</p><button onClick={() => setQuery('')} className="btn-outline mt-4">Clear search</button></div>}
  </section>)
}
