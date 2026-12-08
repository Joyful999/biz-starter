import { useEffect } from 'react'
import { useParams, Link } from 'react-router-dom'
import { ArrowRight, BookOpen, CheckCircle2, Lightbulb, ShieldCheck } from 'lucide-react'
import Seo from '../../components/common/Seo.jsx'
import { track } from '../../utils/analytics.js'
import { useUnpublished } from './usePublishedTools.js'
import { TOOLS } from './toolsConfig.js'
import { CONTENT } from './toolContent.js'
import CalculatorPage from './CalculatorPage.jsx'
import DocumentGenerator from './DocumentGenerator.jsx'

export default function ToolPage() {
  const { slug } = useParams(), hidden = useUnpublished(); const tool = hidden.includes(slug) ? null : TOOLS.find(t => t.slug === slug)
  useEffect(() => { if (tool) track(slug, 'view') }, [slug])
  if (!tool) return <section className="px-4 py-24 text-center"><h1 className="text-3xl">Tool not found</h1><Link to="/tools" className="btn-primary mt-6">See all tools</Link></section>
  const c = CONTENT[slug]
  const ld = [{ '@context': 'https://schema.org', '@type': 'WebApplication', name: tool.title, description: tool.desc, applicationCategory: 'BusinessApplication', offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' } },
    { '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: c.faqs.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })) }]
  return (<>
    <Seo title={`${tool.title} – Free Online | BizStarter`} description={`${tool.desc} Free, no sign-up, works in your browser.`} path={`/tools/${slug}`} jsonLd={ld}/>
    {tool.doc ? <DocumentGenerator kind={tool.doc}/> : <CalculatorPage tool={tool}/>}
    <section className="mx-auto max-w-7xl px-4 pb-16 md:px-6">
      <div className="grid gap-6 lg:grid-cols-[1.1fr_.9fr]">
        <div className="card motion-rise border-slate-200/80 md:p-7"><div className="flex items-center gap-3"><span className="rounded-xl bg-gold/15 p-2.5 text-gold-dark"><BookOpen size={19}/></span><div><p className="text-xs font-bold uppercase tracking-widest text-gold-dark">Quick guide</p><h2 className="mt-1 text-xl">How to use this tool</h2></div></div>
          <div className="mt-5 grid gap-3 sm:grid-cols-3">{[['Choose your currency', 'Select NGN or USD.'], ['Add your figures', 'Enter the values you want to calculate.'], ['Use your result', 'Copy your result or download your document.']].map(([title, detail], i) => <div key={title} className={`motion-rise ${['motion-delay-1', 'motion-delay-2', 'motion-delay-3'][i]} rounded-xl bg-slate-50 p-4`}><span className="grid h-8 w-8 place-items-center rounded-lg bg-white text-sm font-bold text-gold-dark shadow-sm">{i + 1}</span><p className="mt-3 text-sm font-semibold text-navy">{title}</p><p className="mt-1 text-xs leading-5 text-slate-500">{detail}</p></div>)}</div>
        </div>
        <div className="card motion-rise motion-delay-1 border-gold/20 bg-gradient-to-br from-[#fffaf0] to-white md:p-7"><div className="flex items-center gap-3"><span className="rounded-xl bg-white p-2.5 text-gold-dark shadow-sm"><Lightbulb size={19}/></span><div><p className="text-xs font-bold uppercase tracking-widest text-gold-dark">Worked example</p><h2 className="mt-1 text-xl">See it in action</h2></div></div><p className="mt-4 text-sm leading-7 text-slate-600">{c.example}</p><p className="mt-4 inline-flex items-center gap-2 text-xs font-medium text-slate-500"><ShieldCheck size={15} className="text-emerald-600"/> Your entries stay in your browser.</p></div>
      </div>
      <div className="mx-auto mt-12 max-w-3xl"><div className="text-center"><p className="text-xs font-bold uppercase tracking-widest text-gold-dark">Helpful answers</p><h2 className="mt-2 text-2xl md:text-3xl">Frequently asked questions</h2></div>
        <div className="mt-6 space-y-3">{c.faqs.map(([q, a]) => <details key={q} className="group rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition open:border-gold/40 open:shadow-card"><summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-semibold text-navy marker:hidden">{q}<span className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-slate-100 text-lg leading-none text-navy transition group-open:rotate-45 group-open:bg-gold/20">+</span></summary><p className="mt-3 text-sm leading-6 text-slate-600">{a}</p></details>)}</div>
      </div>
      <div className="motion-rise mt-10 flex flex-col gap-4 rounded-2xl bg-navy px-5 py-5 text-white sm:flex-row sm:items-center sm:justify-between md:px-7"><div><p className="font-bold text-white">Want even more ways to stay organized?</p><p className="mt-1 text-sm text-slate-300">Sign up to access more tools for managing your business.</p></div><Link to="/register" className="btn-gold shrink-0">Sign up free <ArrowRight size={15}/></Link></div>
    </section>
  </>)
}
