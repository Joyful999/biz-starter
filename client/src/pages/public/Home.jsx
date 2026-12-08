import { Link } from 'react-router-dom'
import { ArrowRight, ArrowUpRight, Boxes, Calculator, CircleCheck, CircleHelp, FileText, ShieldCheck, Sparkles, TrendingUp } from 'lucide-react'
import Seo from '../../components/common/Seo.jsx'
import { useUnpublished } from '../../features/tools/usePublishedTools.js'
import { TOOLS } from '../../features/tools/toolsConfig.js'
import heroImage from '../../assets/small-business-pos.webp'

const steps = [['Pick a free tool', 'No sign-up needed for any public tool.'], ['Enter your numbers', 'Results update instantly in your browser.'], ['Grow with BizStarter', 'Create a free account to track sales, stock and customers.']]
const faqs = [
  ['Is BizStarter free to use?', 'Yes. BizStarter’s public tools are free to use, with no payment required.'],
  ['Do I need an account to use the tools?', 'No. You can use the public calculators and document generators without signing up. Create a free account to access the business workspace and more ways to manage your business.'],
  ['Which currencies can I use?', 'The tools support Nigerian Naira (NGN) and US Dollars (USD). Amounts are not automatically converted between currencies.'],
  ['Are my calculator inputs sent to a server?', 'No. Public tool calculations run in your browser, so the numbers you enter are not sent to BizStarter’s servers.'],
  ['What can I do with the free tools?', 'Create invoices, receipts and quotations, or calculate profit, markup, VAT, discounts and break-even estimates.'],
]
const highlights = [
  [Calculator, 'Free calculators', 'Price confidently with simple, practical business tools.', '/tools'],
  [FileText, 'Business documents', 'Create polished invoices, receipts and quotations.', '/tools'],
  [Boxes, 'One place to grow', 'Keep your important business activity organized.', '/features'],
]

export default function Home() {
  const hidden = useUnpublished()
  return (<>
    <Seo title="BizStarter – Free Business Tools & Simple Management" description="Free invoice, receipt, quotation, profit, VAT and break-even tools for small businesses. Simple tools. Smarter business." path="/"/>
    <section className="relative isolate overflow-hidden bg-navy">
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-0">
        <img src={heroImage} alt="" className="h-full w-full object-cover object-[center_45%]"/>
        <div className="absolute inset-0 bg-gradient-to-r from-navy/95 via-navy/75 to-navy/45"/>
        <div className="absolute inset-0 bg-gradient-to-b from-navy/15 via-transparent to-navy/45"/>
      </div>
      <div className="relative z-10 mx-auto grid max-w-7xl items-center gap-12 px-4 py-16 md:px-6 md:py-24 lg:grid-cols-[1.05fr_.95fr] lg:gap-16">
        <div className="motion-rise">
          <div className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3.5 py-2 text-xs font-bold tracking-wide text-white shadow-sm backdrop-blur"><Sparkles size={15} className="text-gold"/> MADE FOR SMALL BUSINESSES</div>
          <h1 className="mt-6 max-w-2xl text-5xl leading-[1.08] text-white md:text-6xl">Build a business that runs <span className="relative whitespace-nowrap text-gold">smarter.</span></h1>
          <p className="mt-6 max-w-xl text-lg leading-8 text-slate-100">Practical, free tools to help you price your work, create business documents and stay on top of the numbers that matter.</p>
          <div className="mt-8 flex flex-wrap gap-3"><Link to="/tools" className="btn-gold px-6 py-3">Explore free tools <ArrowRight size={17}/></Link><Link to="/register" className="btn border border-white/30 bg-white/10 px-6 py-3 text-white backdrop-blur transition hover:bg-white/20">Get started free</Link></div>
          <div className="mt-7 flex flex-wrap gap-x-6 gap-y-2 text-sm font-medium text-white/90">
            {['No account for tools', 'Made for everyday work'].map(text => <span key={text} className="inline-flex items-center gap-2"><CircleCheck size={16} className="text-emerald-300"/>{text}</span>)}
          </div>
        </div>
        <div className="relative mx-auto w-full max-w-lg motion-rise motion-delay-2">
          <div aria-hidden="true" className="absolute -inset-4 -z-10 rounded-[2.5rem] bg-gradient-to-br from-gold/25 to-sky-100/70 blur-2xl"/>
          <div className="overflow-hidden rounded-[1.75rem] border border-white/25 bg-navy/65 p-6 text-white shadow-[0_28px_70px_rgba(16,36,58,0.3)] backdrop-blur-xl md:p-8">
            <div className="flex items-start justify-between gap-4">
              <div><p className="text-xs font-bold uppercase tracking-[.18em] text-gold">A clearer view of your business</p><h2 className="mt-2 text-2xl text-white">Profit snapshot</h2></div>
              <span className="motion-drift rounded-2xl bg-white/10 p-3 text-gold"><TrendingUp size={22}/></span>
            </div>
            <div className="mt-7 rounded-2xl border border-white/10 bg-white/[.06] p-5">
              <div className="flex items-end justify-between gap-4"><div><p className="text-sm text-slate-300">Estimated profit</p><p className="mt-1 text-3xl font-bold text-white">₦85,000</p></div><span className="rounded-full bg-emerald-400/15 px-3 py-1 text-xs font-semibold text-emerald-300">34% margin</span></div>
              <div className="mt-5 h-2 overflow-hidden rounded-full bg-white/10"><div className="h-full w-[68%] rounded-full bg-gradient-to-r from-gold to-emerald-300"/></div>
              <div className="mt-3 flex justify-between text-xs text-slate-400"><span>Revenue · ₦250,000</span><span>Costs · ₦150,000</span></div>
            </div>
            <div className="mt-5 grid grid-cols-2 gap-3">
              <div className="rounded-2xl bg-white/[.06] p-4"><p className="text-xs text-slate-400">Quick to use</p><p className="mt-1 font-semibold">Instant estimates</p></div>
              <div className="rounded-2xl bg-white/[.06] p-4"><p className="text-xs text-slate-400">Private by design</p><p className="mt-1 font-semibold">Runs in your browser</p></div>
            </div>
            <p className="mt-4 text-xs text-slate-400">Illustrative example only. Your actual results may differ.</p>
          </div>
          <Link to="/tools/profit-calculator" className="absolute -bottom-5 right-4 inline-flex items-center gap-2 rounded-xl bg-white px-4 py-3 text-sm font-bold text-navy shadow-lg transition hover:-translate-y-1 md:right-8">Try the profit calculator <ArrowUpRight size={16} className="text-gold-dark"/></Link>
        </div>
      </div>
    </section>
    <section className="mx-auto grid max-w-7xl gap-4 px-4 py-10 md:grid-cols-3 md:px-6 md:py-14">
      {highlights.map(([Icon, title, description, to], i) => <Link key={title} to={to} className={`card card-interactive motion-rise ${['motion-delay-1', 'motion-delay-2', 'motion-delay-3'][i]} group flex gap-4 p-5`}>
        <span className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-gold/15 text-gold-dark transition-colors group-hover:bg-gold group-hover:text-white"><Icon size={22}/></span>
        <span><span className="block font-bold text-navy">{title}</span><span className="mt-1 block text-sm leading-6 text-slate-600">{description}</span></span>
      </Link>)}
    </section>
    <section className="mx-auto max-w-7xl px-4 pb-6 md:px-6 md:pb-10">
      <div className="motion-rise group relative isolate overflow-hidden rounded-[1.75rem] bg-gradient-to-br from-navy via-[#163956] to-[#1d4c68] p-6 shadow-[0_20px_55px_rgba(16,36,58,0.16)] md:p-9">
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 overflow-hidden"><div className="motion-pulse absolute -right-20 -top-24 h-72 w-72 rounded-full bg-gold/20 blur-3xl"/><div className="motion-drift-slow absolute -bottom-28 left-1/3 h-64 w-64 rounded-full bg-sky-300/10 blur-3xl"/></div>
        <div className="relative flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
          <div className="max-w-2xl"><p className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3 py-1.5 text-xs font-bold uppercase tracking-[.15em] text-gold"><Sparkles size={14}/> Grow at your pace</p><h2 className="mt-3 text-2xl text-white md:text-3xl">Want more ways to manage your business?</h2><p className="mt-2 max-w-xl text-sm leading-6 text-slate-300 md:text-base">Sign up to access more tools and keep your business organized as it grows.</p></div>
          <Link to="/register" className="btn-gold shrink-0 px-6 py-3 transition duration-300 hover:scale-[1.04] hover:shadow-xl">Sign up free <ArrowUpRight size={17} className="transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"/></Link>
        </div>
      </div>
    </section>
    <section className="relative isolate overflow-hidden bg-gradient-to-b from-white via-[#fbfcfe] to-[#f7f9fc]">
      <div aria-hidden="true" className="pointer-events-none absolute -right-40 top-10 -z-10 h-96 w-96 rounded-full bg-gold/10 blur-3xl"/>
      <div className="mx-auto max-w-7xl px-4 py-16 md:px-6 md:py-20">
        <div className="flex flex-wrap items-end justify-between gap-5">
          <div className="motion-rise"><p className="inline-flex items-center gap-2 text-sm font-bold uppercase tracking-[.16em] text-gold-dark"><Calculator size={16}/> Your toolkit</p><h2 className="mt-2 text-3xl md:text-4xl">Popular business tools</h2><p className="mt-2 max-w-xl leading-6 text-slate-600">Get useful answers and create polished documents in just a few simple steps.</p></div>
          <Link to="/tools" className="group inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-bold text-navy shadow-sm transition duration-200 hover:-translate-y-0.5 hover:border-gold/50 hover:text-gold-dark hover:shadow-md">View all tools <ArrowRight size={16} className="transition-transform group-hover:translate-x-1"/></Link>
        </div>
        <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">{TOOLS.slice(3).filter(t => !hidden.includes(t.slug)).map((t, i) => <Link key={t.slug} to={`/tools/${t.slug}`} className={`card card-interactive motion-rise ${['motion-delay-1', 'motion-delay-2', 'motion-delay-3', 'motion-delay-4', 'motion-delay-5'][Math.min(i, 4)]} group relative isolate overflow-hidden border-slate-200/80 bg-white p-6 transition duration-300 hover:-translate-y-2 hover:border-gold/40 hover:shadow-[0_20px_45px_rgba(16,36,58,0.12)]`}>
          <span aria-hidden="true" className="pointer-events-none absolute -right-12 -top-14 -z-10 h-36 w-36 rounded-full bg-gold/0 blur-2xl transition duration-500 group-hover:bg-gold/20"/>
          <div className="flex items-start justify-between gap-3"><span className="grid h-12 w-12 place-items-center rounded-2xl bg-gradient-to-br from-gold/20 to-amber-50 text-gold-dark transition duration-300 group-hover:rotate-3 group-hover:scale-110 group-hover:from-gold group-hover:to-gold-dark group-hover:text-white"><Calculator size={21}/></span><ArrowUpRight size={17} className="text-slate-300 transition duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-gold-dark"/></div>
          <h3 className="mt-5 text-lg transition-colors duration-200 group-hover:text-gold-dark">{t.title}</h3><p className="mt-2 min-h-12 text-sm leading-6 text-slate-600">{t.desc}</p>
          <span className="mt-5 inline-flex items-center gap-2 border-t border-slate-100 pt-4 text-sm font-bold text-navy transition-colors group-hover:text-gold-dark">Open tool <ArrowRight size={15} className="transition-transform duration-200 group-hover:translate-x-1"/></span>
        </Link>)}</div>
      </div>
    </section>
    <section className="relative isolate overflow-hidden">
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10">
        <img src={heroImage} alt="" className="h-full w-full object-cover object-[center_55%]"/>
        <div className="absolute inset-0 bg-gradient-to-r from-white/95 via-white/90 to-white/75"/>
      </div>
      <div className="mx-auto max-w-7xl px-4 py-16 md:px-6 md:py-20"><div className="text-center"><p className="text-sm font-bold uppercase tracking-widest text-gold-dark">Simple by design</p><h2 className="mt-2 text-3xl md:text-4xl">A better way to get started</h2></div>
      <div className="mt-9 grid gap-5 md:grid-cols-3">{steps.map(([title, description], i) => <div key={title} className={`card card-interactive motion-rise motion-delay-${i + 1} relative overflow-hidden border-white/70 bg-white/85 shadow-lg backdrop-blur-md`}>
        <span className="absolute -right-2 -top-5 text-8xl font-black text-gold/10">{i + 1}</span><div className="relative"><span className="text-xs font-bold uppercase tracking-widest text-gold-dark">STEP 0{i + 1}</span><h3 className="mt-3 text-lg">{title}</h3><p className="mt-2 text-sm leading-6 text-slate-600">{description}</p></div>
      </div>)}</div></div></section>
    <section className="relative isolate overflow-hidden bg-gradient-to-br from-white via-[#f8fafc] to-[#f7f1e4]">
      <div aria-hidden="true" className="pointer-events-none absolute -left-32 top-12 -z-10 h-80 w-80 rounded-full bg-sky-100/70 blur-3xl"/>
      <div className="mx-auto grid max-w-7xl items-center gap-10 px-4 py-16 md:px-6 md:py-20 lg:grid-cols-[1.05fr_.95fr] lg:gap-14">
        <div className="motion-rise">
          <p className="inline-flex items-center gap-2 rounded-full border border-gold/25 bg-white px-3 py-1.5 text-xs font-bold uppercase tracking-[.16em] text-gold-dark shadow-sm"><CircleHelp size={15}/> Good to know</p>
          <h2 className="mt-4 text-3xl md:text-4xl">Frequently asked questions</h2>
          <p className="mt-3 max-w-xl leading-7 text-slate-600">Quick answers to help you get more from BizStarter and feel confident using our tools.</p>
          <div className="mt-7 space-y-3">{faqs.map(([question, answer], i) => <details key={question} className={`group rounded-2xl border border-slate-200/80 bg-white/90 p-4 shadow-sm transition duration-200 open:border-gold/45 open:shadow-card motion-rise ${['motion-delay-1', 'motion-delay-2', 'motion-delay-3', 'motion-delay-4', 'motion-delay-5'][i]}`}>
            <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-semibold text-navy marker:hidden"><span className="flex items-start gap-3"><span className="mt-0.5 text-xs font-bold text-gold-dark">0{i + 1}</span>{question}</span><span className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-slate-100 text-lg leading-none text-navy transition group-open:rotate-45 group-open:bg-gold/20">+</span></summary>
            <p className="ml-7 mt-3 text-sm leading-6 text-slate-600">{answer}</p>
          </details>)}</div>
        </div>
        <aside className="motion-rise motion-delay-2 relative isolate flex min-h-[26rem] flex-col justify-between overflow-hidden rounded-[1.75rem] bg-gradient-to-br from-navy via-[#163956] to-[#1d4c68] p-6 text-white shadow-[0_24px_70px_rgba(16,36,58,0.2)] md:min-h-[31rem] md:p-8">
          <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 overflow-hidden"><div className="motion-pulse absolute -right-20 -top-24 h-72 w-72 rounded-full bg-gold/20 blur-3xl"/><div className="motion-drift-slow absolute -bottom-24 -left-20 h-64 w-64 rounded-full bg-sky-300/10 blur-3xl"/><div className="motion-orbit absolute right-8 top-12 h-36 w-36 rounded-full border border-dashed border-white/15"/></div>
          <div><p className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[.17em] text-gold"><Sparkles size={14}/> Here to help</p><h3 className="mt-3 max-w-sm text-2xl leading-tight text-white md:text-3xl">Simple answers. More confident decisions.</h3><p className="mt-3 max-w-md text-sm leading-6 text-slate-300">Whether you’re pricing your next job or getting your business organized, start with the answer you need.</p></div>
          <div className="relative my-8 flex min-h-40 flex-1 items-center justify-center">
            <div className="motion-drift absolute left-1 top-4 rounded-2xl border border-white/15 bg-white/10 p-4 shadow-xl backdrop-blur"><Calculator size={23} className="text-gold"/><p className="mt-2 text-xs font-semibold text-white">Quick calculations</p></div>
            <div className="motion-drift-slow absolute right-0 top-2 rounded-2xl border border-white/15 bg-white/10 p-4 shadow-xl backdrop-blur"><FileText size={22} className="text-sky-200"/><p className="mt-2 text-xs font-semibold text-white">Ready-to-use docs</p></div>
            <div className="motion-orbit absolute h-40 w-40 rounded-full border border-dashed border-white/20"/>
            <div className="relative z-10 grid h-24 w-24 place-items-center rounded-[1.75rem] border border-white/20 bg-white/10 text-gold shadow-2xl backdrop-blur"><CircleHelp size={40}/></div>
            <div className="motion-drift absolute bottom-0 right-5 rounded-2xl border border-white/15 bg-white/10 p-3 shadow-xl backdrop-blur"><ShieldCheck size={20} className="text-emerald-300"/><p className="mt-1 text-[11px] font-semibold text-white">Private by design</p></div>
          </div>
          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-5"><p className="text-sm text-slate-300">Ready to explore?</p><Link to="/tools" className="btn-gold">Browse free tools <ArrowRight size={15}/></Link></div>
        </aside>
      </div>
    </section>
    {/* <section className="relative overflow-hidden bg-navy px-4 py-16 text-center md:py-20">
      <div aria-hidden="true" className="absolute -right-12 -top-24 h-72 w-72 rounded-full bg-gold/10 blur-3xl"/>
      <p className="relative text-sm font-bold uppercase tracking-widest text-gold">Your next good business decision</p><h2 className="relative mt-3 text-3xl text-white md:text-4xl">Start with a free tool today.</h2><p className="relative mx-auto mt-3 max-w-xl text-slate-300">No complicated setup. Pick a tool, get a clear result and get back to business.</p><Link to="/tools" className="btn-gold relative mt-7">Explore free tools <ArrowRight size={16}/></Link>
    </section> */}
  </>)
}
