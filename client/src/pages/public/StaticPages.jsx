import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, ArrowUpRight, BarChart3, Boxes, Briefcase, Building2, Calculator, CheckCircle2, Compass, FileText, Globe2, HeartHandshake, Lightbulb, LoaderCircle, Mail, MessageSquare, Receipt, RefreshCw, ShieldCheck, Sparkles, Store, Target, TrendingUp, UserRound, Users, WalletCards } from 'lucide-react'
import Seo from '../../components/common/Seo.jsx'
import logo from '../../assets/logo.png'
import smallBusinessImage from '../../assets/small-business-team.jpg'
const Page = ({ title, path, desc, children }) => (<><Seo title={`${title} | BizStarter`} description={desc} path={path}/>
  <section className="mx-auto max-w-4xl px-4 py-12 md:px-6 md:py-16"><div className="mb-8 rounded-[1.75rem] bg-gradient-to-br from-white to-[#f7f1e4] p-7 md:p-10"><p className="text-xs font-bold uppercase tracking-[.18em] text-gold-dark">BizStarter · Simple tools, smarter business</p><h1 className="mt-3 text-3xl md:text-4xl">{title}</h1><p className="mt-3 max-w-2xl text-sm leading-6 text-slate-600">{desc}</p></div><div className="space-y-4 leading-7 text-slate-600">{children}</div></section></>)
const LegalSection = ({ title, children }) => <section><h2 className="mb-2 mt-7 text-xl font-bold text-navy">{title}</h2><div className="space-y-3">{children}</div></section>
const LegalList = ({ items }) => <ul className="list-disc space-y-1 pl-6">{items.map((item, index) => <li key={index}>{item}</li>)}</ul>

export const Features = () => <Page title="Features" path="/features" desc="Sales, expenses, inventory, customers, invoices and reports in one simple workspace.">
  <p>Free tools are available now. The business management workspace is under development and is not live yet.</p>
  <ul className="grid gap-3 sm:grid-cols-2">{['Sales tracking', 'Expense tracking', 'Inventory and low-stock alerts', 'Customer records', 'Invoices and quotations', 'Estimated profit reports'].map(f => <li key={f} className="card py-4 font-medium text-navy">{f} <span className="block text-xs font-normal text-amber-700">Coming soon</span></li>)}</ul></Page>
export const Pricing = () => <Page title="Pricing" path="/pricing" desc="BizStarter launches completely free."><div className="card"><p className="text-2xl font-bold text-navy">Free</p><p className="mt-2">All public tools are free with no account. No payments are collected and no paid plans exist at launch.</p></div></Page>
export function About() {
  const tools = [
    [Receipt, 'Invoice generator', 'Create professional invoices for products and services.'],
    [CheckCircle2, 'Receipt generator', 'Generate clear payment receipts for customers.'],
    [FileText, 'Quotation generator', 'Prepare quotations and communicate pricing professionally.'],
    [TrendingUp, 'Profit calculator', 'Estimate business profit, costs and profit margins.'],
    [BarChart3, 'Markup calculator', 'Calculate selling prices based on product costs and desired markup.'],
    [Calculator, 'VAT calculator', 'Calculate tax amounts using a rate you choose.'],
    [WalletCards, 'Discount calculator', 'Work out discounts, savings and final selling prices.'],
    [Target, 'Break-even calculator', 'Estimate the sales quantity or revenue needed to cover costs.'],
  ]
  const workspace = [
    [TrendingUp, 'Sales and expenses', 'Monitor sales activity and business expenses.'],
    [Boxes, 'Products and inventory', 'Manage products and keep an eye on stock.'],
    [Users, 'Customer records', 'Keep customer information organized.'],
    [FileText, 'Invoices and quotations', 'Create and manage key business documents.'],
    [WalletCards, 'Payments and balances', 'Record payments and monitor outstanding balances.'],
    [BarChart3, 'Reports and summaries', 'Review business performance and activity.'],
  ]
  const audiences = [
    [Lightbulb, 'Entrepreneurs and startups', 'Build organized business processes as you turn an idea into a venture.'],
    [Store, 'Small business owners', 'Manage sales, expenses, inventory, customers and business documents.'],
    [Briefcase, 'Freelancers and professionals', 'Prepare quotations, issue invoices, record payments and organize client information.'],
    [Boxes, 'Retailers and vendors', 'Get better visibility into products, stock, sales and customer transactions.'],
    [TrendingUp, 'Growing businesses', 'Bring more structure to everyday operations as your business expands.'],
  ]
  const benefits = [
    [Sparkles, 'Simple and practical', 'Useful functionality and straightforward experiences, without unnecessary complexity.'],
    [Globe2, 'Accessible free tools', 'Use published business tools without creating an account.'],
    [Boxes, 'Organized management', 'Bring important business activities into one workspace instead of relying on disconnected tools.'],
    [TrendingUp, 'Designed for growth', 'Practical support for a new venture or an established business, with room to evolve.'],
    [WalletCards, 'Flexible currency support', 'Work in NGN or USD without automatically mixing or converting financial records.'],
    [RefreshCw, 'Built with growth in mind', 'We aim to introduce capabilities that respond to changing business needs as the platform develops.'],
  ]
  const values = [
    [Sparkles, 'Simplicity', 'Make business management easier to understand and use.'],
    [Globe2, 'Accessibility', 'Make useful digital business tools available to entrepreneurs and small businesses.'],
    [ShieldCheck, 'Reliability', 'Develop tools and features that handle information and calculations carefully and consistently.'],
    [Lightbulb, 'Innovation', 'Look for practical ways technology can improve everyday business activities.'],
    [HeartHandshake, 'Customer focus', 'Let business owners’ needs guide how BizStarter is developed and improved.'],
    [RefreshCw, 'Continuous improvement', 'Keep learning, improving and introducing features that provide meaningful value.'],
  ]
  return <><Seo title="About BizStarter | Simple tools, smarter business" description="Learn about BizStarter, why we are building practical business tools, and how we support small businesses, freelancers and startups." path="/about"/>
    <main className="overflow-hidden">
      <section className="relative isolate overflow-hidden bg-gradient-to-br from-navy via-[#163956] to-[#1d4c68]">
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 overflow-hidden"><div className="motion-pulse absolute -right-24 -top-32 h-96 w-96 rounded-full bg-gold/20 blur-3xl"/><div className="motion-drift-slow absolute -bottom-36 left-1/4 h-96 w-96 rounded-full bg-sky-300/10 blur-3xl"/><div className="motion-orbit absolute right-12 top-12 hidden h-48 w-48 rounded-full border border-dashed border-white/15 md:block"/></div>
        <div className="mx-auto grid max-w-7xl items-center gap-10 px-4 py-16 md:px-6 md:py-24 lg:grid-cols-[1.1fr_.9fr]">
          <div className="motion-rise"><p className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3 py-1.5 text-xs font-bold uppercase tracking-[.16em] text-gold"><Sparkles size={14}/> About BizStarter</p><h1 className="mt-5 max-w-2xl text-4xl leading-tight text-white md:text-5xl">Empowering businesses to start smart, stay organized and grow.</h1><p className="mt-4 text-sm font-bold tracking-wide text-gold">BizStarter — Simple tools. Smarter business.</p><p className="mt-5 max-w-2xl text-base leading-7 text-slate-300 md:text-lg">BizStarter is a business productivity and management platform designed to make running a business simpler, more organized and more efficient.</p><p className="mt-4 max-w-2xl text-base leading-7 text-slate-300">We bring essential business tools and practical management features together in one accessible platform, helping entrepreneurs, small business owners, freelancers, vendors and growing enterprises manage important business activities more effectively.</p><div className="mt-7 flex flex-wrap gap-3"><Link to="/tools" className="btn-gold">Explore free tools <ArrowRight size={16}/></Link><Link to="/contact" className="btn border border-white/20 bg-white/10 text-white transition hover:bg-white/15">Talk to us</Link></div></div>
          <div className="motion-rise motion-delay-2 relative mx-auto w-full max-w-md"><div aria-hidden="true" className="absolute -inset-5 rounded-[2.5rem] bg-gradient-to-br from-gold/20 to-sky-300/10 blur-2xl"/><div className="relative overflow-hidden rounded-[1.75rem] border border-white/15 bg-white/[.08] p-6 shadow-[0_28px_70px_rgba(0,0,0,.2)] backdrop-blur-md md:p-8"><div className="rounded-2xl bg-white p-3 shadow-xl transition duration-300 hover:-translate-y-1 hover:shadow-2xl"><img src={logo} alt="BizStarter logo" className="mx-auto h-28 w-full object-contain md:h-36"/></div><p className="mt-6 text-center text-xs font-bold uppercase tracking-[.18em] text-gold">Start smart. Stay organized. Grow.</p><p className="mx-auto mt-2 max-w-xs text-center text-sm leading-6 text-slate-300">Practical business tools for clearer decisions and more organized operations.</p></div></div>
        </div>
      </section>
      <section className="mx-auto max-w-7xl px-4 py-14 md:px-6 md:py-20">
        <div className="grid items-stretch gap-8 lg:grid-cols-2 lg:gap-12">
          <div className="motion-rise flex flex-col justify-center"><p className="text-xs font-bold uppercase tracking-[.16em] text-gold-dark">Why we’re here</p><h2 className="mt-3 text-3xl leading-tight md:text-4xl">Less complexity. More room to build.</h2><div className="mt-5 space-y-4 text-base leading-8 text-slate-600">
            <p>Starting and managing a business comes with many responsibilities. Invoices, receipts, sales, expenses, inventory and customer records all compete for an owner’s attention.</p><p>Many small businesses manage these tasks in notebooks, spreadsheets or disconnected applications. That can make everyday operations unnecessarily complicated, time-consuming and difficult to manage.</p><p>BizStarter was created to offer a simpler approach: bring essential tools and practical management features into one accessible platform, so business owners can stay organized, make informed decisions and spend more time serving customers and growing their operations.</p>
          </div></div>
          <figure className="motion-rise motion-delay-2 group relative isolate min-h-[22rem] overflow-hidden rounded-[1.75rem] bg-navy shadow-[0_24px_65px_rgba(16,36,58,.17)] lg:min-h-0"><img src={smallBusinessImage} alt="A small business team collaborating around a table" className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"/><div aria-hidden="true" className="absolute inset-0 bg-gradient-to-t from-navy/85 via-navy/10 to-transparent"/><figcaption className="absolute inset-x-0 bottom-0 p-6 text-white md:p-8"><span className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3 py-1.5 text-xs font-semibold backdrop-blur"><Sparkles size={14} className="text-gold"/> Practical tools, one place</span><p className="mt-3 max-w-md text-xl font-bold leading-snug md:text-2xl">More clarity for the work you do every day.</p></figcaption></figure>
        </div>
      </section>
      <section className="bg-gradient-to-br from-[#f7f9fc] to-[#fffaf0]"><div className="mx-auto grid max-w-7xl gap-5 px-4 py-14 md:grid-cols-2 md:px-6 md:py-20">
        <article className="card motion-rise relative isolate overflow-hidden border-white/80 p-7 md:p-9"><div aria-hidden="true" className="motion-pulse absolute -right-14 -top-16 -z-10 h-48 w-48 rounded-full bg-gold/15 blur-3xl"/><span className="grid h-12 w-12 place-items-center rounded-2xl bg-gold/15 text-gold-dark"><Target size={23}/></span><p className="mt-5 text-xs font-bold uppercase tracking-[.16em] text-gold-dark">Our mission</p><h2 className="mt-2 text-2xl md:text-3xl">Simplify everyday business management.</h2><p className="mt-4 leading-7 text-slate-600">Our mission is to provide accessible, reliable and practical digital tools that empower entrepreneurs and small businesses to operate more efficiently. We aim to reduce the complexity of routine tasks, improve organization and help owners make better use of their time and resources.</p></article>
        <article className="card card-interactive motion-rise motion-delay-2 relative isolate overflow-hidden border-navy/10 bg-navy p-7 text-white md:p-9"><div aria-hidden="true" className="motion-drift-slow absolute -bottom-16 -right-10 -z-10 h-52 w-52 rounded-full bg-sky-300/15 blur-3xl"/><span className="grid h-12 w-12 place-items-center rounded-2xl bg-white/10 text-gold"><Compass size={23}/></span><p className="mt-5 text-xs font-bold uppercase tracking-[.16em] text-gold">Our vision</p><h2 className="mt-2 text-2xl text-white md:text-3xl">A trusted platform for businesses at every stage.</h2><p className="mt-4 leading-7 text-slate-300">We envision a future where entrepreneurs and small businesses can access the essential digital tools they need from one convenient platform, regardless of the size or stage of their business.</p></article>
      </div></section>
      <section className="mx-auto max-w-7xl px-4 py-14 md:px-6 md:py-20"><header className="motion-rise max-w-3xl"><p className="text-xs font-bold uppercase tracking-[.16em] text-gold-dark">What we offer</p><h2 className="mt-3 text-3xl md:text-4xl">Business tools and management, brought together.</h2><p className="mt-3 leading-7 text-slate-600">BizStarter combines free tools with practical business management features. Start with a tool, then explore the workspace as your needs grow.</p></header>
        <div className="mt-10"><div className="flex items-start gap-4"><span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-gold/15 text-gold-dark"><Calculator size={21}/></span><div><h3 className="text-xl">Free business tools</h3><p className="mt-1 text-sm leading-6 text-slate-600">Available without creating an account, these tools simplify common calculations and documentation tasks.</p></div></div>
          <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">{tools.map(([Icon, title, description], i) => <article key={title} className={`card card-interactive motion-rise ${['motion-delay-1','motion-delay-2','motion-delay-3','motion-delay-4','motion-delay-5'][Math.min(i,4)]} group p-5`}><span className="grid h-10 w-10 place-items-center rounded-xl bg-gold/10 text-gold-dark transition duration-300 group-hover:rotate-3 group-hover:scale-110 group-hover:bg-gold group-hover:text-white"><Icon size={19}/></span><h4 className="mt-4 font-bold text-navy">{title}</h4><p className="mt-2 text-sm leading-6 text-slate-600">{description}</p></article>)}</div>
          {/* <p className="mt-4 rounded-xl border border-gold/20 bg-amber-50/70 p-4 text-sm leading-6 text-amber-900">Our objective is to make everyday business tools convenient and accessible. Calculations and generated documents are practical aids, not a substitute for professional financial, tax or legal advice.</p> */}
        </div>
        <div className="mt-12 grid gap-7 lg:grid-cols-[.8fr_1.2fr]"><div><p className="text-xs font-bold uppercase tracking-[.16em] text-gold-dark">For registered users</p><h3 className="mt-2 text-2xl">A dedicated business workspace</h3><p className="mt-3 text-sm leading-6 text-slate-600">Organize important activities and review information from a more structured environment. Feature availability may vary as the platform continues to develop.</p></div>
          <div className="grid gap-3 sm:grid-cols-2">{workspace.map(([Icon, title, description], i) => <div key={title} className={`motion-rise ${['motion-delay-1','motion-delay-2','motion-delay-3','motion-delay-4','motion-delay-5'][Math.min(i,4)]} flex gap-3 rounded-2xl border border-slate-200/80 bg-white p-4 transition duration-200 hover:-translate-y-1 hover:border-gold/40 hover:shadow-md`}><span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-navy/5 text-navy"><Icon size={17}/></span><div><h4 className="text-sm font-bold text-navy">{title}</h4><p className="mt-1 text-xs leading-5 text-slate-500">{description}</p></div></div>)}</div>
        </div>
        <div className="mt-10 rounded-[1.5rem] bg-gradient-to-r from-navy to-[#1d4c68] p-6 text-white md:p-8"><div className="flex flex-col gap-4 sm:flex-row sm:items-center"><span className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-white/10 text-gold"><BarChart3 size={23}/></span><div><p className="text-xs font-bold uppercase tracking-[.15em] text-gold">Business organization and insights</p><p className="mt-2 max-w-4xl text-sm leading-6 text-slate-300">Organized dashboards, transaction histories, financial summaries and reports can help users review business information, identify areas that need attention and understand how everyday operations are progressing.</p></div></div></div>
      </section>
      <section className="bg-[#f7f9fc]"><div className="mx-auto max-w-7xl px-4 py-14 md:px-6 md:py-20"><header className="motion-rise mx-auto max-w-3xl text-center"><p className="text-xs font-bold uppercase tracking-[.16em] text-gold-dark">Who we serve</p><h2 className="mt-3 text-3xl md:text-4xl">For the people building and growing businesses.</h2><p className="mt-3 leading-7 text-slate-600">BizStarter is designed for people and businesses looking for a simpler way to manage everyday operations.</p></header>
        <div className="mt-9 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{audiences.map(([Icon, title, description], i) => <article key={title} className={`card card-interactive motion-rise ${['motion-delay-1','motion-delay-2','motion-delay-3','motion-delay-4','motion-delay-5'][i]} group p-5`}><span className="grid h-11 w-11 place-items-center rounded-xl bg-navy/5 text-navy transition duration-300 group-hover:bg-navy group-hover:text-gold"><Icon size={21}/></span><h3 className="mt-4 text-lg">{title}</h3><p className="mt-2 text-sm leading-6 text-slate-600">{description}</p></article>)}</div>
      </div></section>
      <section className="mx-auto max-w-7xl px-4 py-14 md:px-6 md:py-20"><header className="motion-rise max-w-3xl"><p className="text-xs font-bold uppercase tracking-[.16em] text-gold-dark">Why choose BizStarter?</p><h2 className="mt-3 text-3xl md:text-4xl">Practical support for real business needs.</h2></header>
        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{benefits.map(([Icon, title, description], i) => <article key={title} className={`card card-interactive motion-rise ${['motion-delay-1','motion-delay-2','motion-delay-3','motion-delay-4','motion-delay-5'][i]} p-5`}><span className="grid h-10 w-10 place-items-center rounded-xl bg-gold/15 text-gold-dark"><Icon size={19}/></span><h3 className="mt-4 font-bold">{title}</h3><p className="mt-2 text-sm leading-6 text-slate-600">{description}</p></article>)}</div>
      </section>
      <section className="bg-gradient-to-b from-[#f7f9fc] to-white"><div className="mx-auto max-w-7xl px-4 py-14 md:px-6 md:py-20"><header className="motion-rise mx-auto max-w-3xl text-center"><p className="text-xs font-bold uppercase tracking-[.16em] text-gold-dark">Our core values</p><h2 className="mt-3 text-3xl md:text-4xl">The principles behind the platform</h2><p className="mt-3 leading-7 text-slate-600">These values shape how we build BizStarter and how we think about supporting business owners.</p></header>
        <div className="mt-9 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{values.map(([Icon, title, description], i) => <article key={title} className={`card card-interactive motion-rise ${['motion-delay-1','motion-delay-2','motion-delay-3','motion-delay-4','motion-delay-5'][i]} group p-5`}><span className="grid h-10 w-10 place-items-center rounded-xl bg-gold/15 text-gold-dark transition-transform duration-300 group-hover:rotate-6 group-hover:scale-110"><Icon size={19}/></span><h3 className="mt-4 font-bold">{title}</h3><p className="mt-2 text-sm leading-6 text-slate-600">{description}</p></article>)}</div>
      </div></section>
      <section className="mx-auto grid max-w-7xl gap-5 px-4 py-14 md:grid-cols-2 md:px-6 md:py-20">
        <article className="card motion-rise p-6 md:p-8"><span className="grid h-11 w-11 place-items-center rounded-xl bg-emerald-50 text-emerald-700"><ShieldCheck size={21}/></span><p className="mt-5 text-xs font-bold uppercase tracking-[.16em] text-gold-dark">Our commitment</p><h2 className="mt-2 text-2xl">We treat business information with care.</h2><p className="mt-4 text-sm leading-7 text-slate-600">Sales, expenses, customer details, invoices and inventory are important parts of running a business. We are committed to building user-friendly features, maintaining appropriate security practices, improving platform reliability and making tools easier to access. We recognize every business is different, and aim to support different business types without making everyday tasks unnecessarily complicated.</p></article>
        <article className="card motion-rise motion-delay-2 relative isolate overflow-hidden bg-navy p-6 text-white md:p-8"><div aria-hidden="true" className="motion-pulse absolute -right-12 -top-16 -z-10 h-56 w-56 rounded-full bg-gold/15 blur-3xl"/><span className="grid h-11 w-11 place-items-center rounded-xl bg-white/10 text-gold"><Globe2 size={21}/></span><p className="mt-5 text-xs font-bold uppercase tracking-[.16em] text-gold">Looking ahead</p><h2 className="mt-2 text-2xl text-white">A growing productivity platform.</h2><p className="mt-4 text-sm leading-7 text-slate-300">BizStarter is more than a collection of calculators and document generators. We are beginning with essential tools and core business management capabilities, with the ambition to expand as business needs evolve.</p><p className="mt-5 border-l-2 border-gold pl-4 text-base font-semibold leading-7 text-white">When business management becomes simpler, business owners have more room to focus on growth.</p></article>
      </section>
      <section className="px-4 pb-14 md:px-6 md:pb-20"><div className="motion-rise relative isolate mx-auto max-w-7xl overflow-hidden rounded-[1.75rem] bg-gradient-to-br from-navy via-[#163956] to-[#1d4c68] p-7 text-white shadow-[0_22px_60px_rgba(16,36,58,.18)] md:p-10"><div aria-hidden="true" className="motion-pulse absolute -right-16 -top-24 -z-10 h-72 w-72 rounded-full bg-gold/15 blur-3xl"/><div className="relative flex flex-col gap-6 md:flex-row md:items-center md:justify-between"><div className="max-w-2xl"><p className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[.15em] text-gold"><Sparkles size={14}/> Start your business journey</p><h2 className="mt-3 text-2xl text-white md:text-3xl">Start smart. Stay organized. Grow with confidence.</h2><p className="mt-3 text-sm leading-6 text-slate-300">Whether you are launching your first business, managing an existing venture or looking for better ways to organize operations, BizStarter is here to help you take the next step.</p><p className="mt-2 text-sm leading-6 text-slate-300">Explore free business tools, create professional documents and discover a simpler way to manage your business.</p><a href={import.meta.env.VITE_CODEKING_URL || 'https://codeking-six.vercel.app/'} target="_blank" rel="noreferrer" className="group mt-6 flex w-fit max-w-full items-center gap-3 rounded-2xl border border-white/15 bg-white/[.06] px-4 py-3 transition duration-300 hover:-translate-y-0.5 hover:border-gold/50 hover:bg-white/10 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold"><span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-gold/15 text-gold transition-transform duration-300 group-hover:rotate-6 group-hover:scale-105"><Building2 size={19}/></span><span className="min-w-0"><span className="block text-[10px] font-bold uppercase tracking-[.16em] text-slate-400">Proudly developed by</span><span className="mt-0.5 flex items-center gap-1.5 font-bold text-white">CodeKing <ArrowUpRight size={14} className="text-gold transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"/></span><span className="mt-0.5 block text-xs text-slate-300">Practical digital solutions for growing businesses.</span></span></a></div><div className="flex shrink-0 flex-wrap gap-3"><Link to="/tools" className="btn-gold">Explore free tools <ArrowRight size={16}/></Link><Link to="/register" className="btn border border-white/20 bg-white/10 text-white transition hover:bg-white/15">Get started <ArrowUpRight size={16}/></Link></div></div></div></section>
    </main>
  </>
}

export function Contact() {
  const [s, setS] = useState({ status: 'idle' })
  const submit = async e => {
    e.preventDefault(); const f = Object.fromEntries(new FormData(e.target)); setS({ status: 'sending' })
    try {
      const r = await fetch(`${import.meta.env.VITE_API_URL || ''}/api/v1/contact`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(f) })
      const j = await r.json().catch(() => ({})); if (!r.ok) throw new Error(j?.error?.message || 'Something went wrong.')
      setS({ status: 'done' }); e.target.reset()
    } catch (err) { setS({ status: 'error', msg: err.message }) }
  }
  const fieldIcon = (Icon, children) => <div className="relative"><Icon size={17} className="pointer-events-none absolute left-3.5 top-3.5 text-slate-400"/>{children}</div>
  return <><Seo title="Contact | BizStarter" description="Business enquiries: custom software, websites and automation." path="/contact"/>
    <section className="mx-auto max-w-7xl px-4 py-10 md:px-6 md:py-14">
      <header className="mx-auto mb-8 max-w-3xl text-center motion-rise">
        <p className="inline-flex items-center gap-2 rounded-full border border-gold/25 bg-white px-3 py-1.5 text-xs font-bold uppercase tracking-widest text-gold-dark"><Sparkles size={14}/> Let’s build something useful</p>
        <h1 className="mt-4 text-4xl md:text-5xl">Let’s talk about your next idea.</h1>
        <p className="mx-auto mt-4 max-w-2xl leading-7 text-slate-600">Tell us a little about your project. Whether you need a website, custom software or business automation, we’d love to hear from you.</p>
      </header>
      <div className="grid items-stretch gap-6 lg:grid-cols-[1.05fr_.95fr]">
        <form onSubmit={submit} aria-busy={s.status === 'sending'} className="card motion-rise motion-delay-1 space-y-5 border-slate-200/80 p-5 shadow-[0_20px_60px_rgba(16,36,58,0.08)] md:p-8">
          <div><h2 className="text-xl">Send us a message</h2><p className="mt-1 text-sm text-slate-500">We’ll use your details only to respond to your enquiry.</p></div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div><label className="label" htmlFor="name">Your name</label>{fieldIcon(UserRound, <input id="name" name="name" autoComplete="name" required minLength={2} maxLength={100} placeholder="e.g. Alex Johnson" className="input pl-10"/>)}</div>
            <div><label className="label" htmlFor="email">Email address</label>{fieldIcon(Mail, <input id="email" name="email" type="email" autoComplete="email" required maxLength={254} placeholder="you@company.com" className="input pl-10"/>)}</div>
          </div>
          <div><label className="label" htmlFor="organisation">Organization <span className="font-normal text-slate-400">(optional)</span></label>{fieldIcon(Building2, <input id="organisation" name="organisation" autoComplete="organization" maxLength={150} placeholder="Your business or team" className="input pl-10"/>)}</div>
          <div><label className="label" htmlFor="message">How can we help?</label><div className="relative"><MessageSquare size={17} className="pointer-events-none absolute left-3.5 top-3.5 text-slate-400"/><textarea id="message" name="message" required minLength={10} maxLength={2000} rows={5} placeholder="Share a few details about what you’re looking to build..." className="input resize-y pl-10"/></div><p className="mt-1 text-xs text-slate-400">A few sentences is a great place to start.</p></div>
          <input name="website" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden="true"/>
          {s.status === 'done' && <p role="status" className="result-enter flex items-center gap-2 rounded-xl border border-green-200 bg-green-50 p-3 text-sm text-green-700"><CheckCircle2 size={17}/> Thanks, your message was sent. We’ll be in touch.</p>}
          {s.status === 'error' && <p role="alert" className="result-enter rounded-xl border border-red-100 bg-red-50 p-3 text-sm text-red-700">{s.msg}</p>}
          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4"><p className="inline-flex items-center gap-2 text-xs text-slate-500"><ShieldCheck size={15} className="text-emerald-600"/> Your message is sent securely.</p>
            <button className="btn-gold min-w-40" disabled={s.status === 'sending'}>{s.status === 'sending' ? <><LoaderCircle size={16} className="animate-spin"/> Sending…</> : <>Send enquiry <ArrowRight size={16}/></>}</button></div>
          <aside className="rounded-2xl border border-gold/20 bg-gradient-to-br from-slate-50 via-white to-amber-50/70 p-4 shadow-sm md:p-5">
            <div className="flex items-center gap-3">
              <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-navy text-gold"><Building2 size={19}/></span>
              <div><p className="text-xs font-bold uppercase tracking-[.14em] text-slate-500">Platform details</p><p className="mt-0.5 font-semibold text-navy">BizStarter · Sponsored by CodeKing</p></div>
            </div>
            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              <div className="rounded-xl border border-slate-100 bg-white/80 p-3"><p className="text-xs font-medium text-slate-500">Platform</p><p className="mt-1 font-semibold text-navy">BizStarter</p></div>
              <div className="rounded-xl border border-slate-100 bg-white/80 p-3"><p className="text-xs font-medium text-slate-500">Sponsor</p><p className="mt-1 font-semibold text-navy">CodeKing</p></div>
            </div>
            <a href="mailto:bizstarter10@gmail.com" className="mt-3 flex items-center justify-between gap-3 rounded-xl border border-slate-100 bg-white/80 p-3 transition hover:border-gold/40 hover:bg-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold">
              <span className="min-w-0"><span className="block text-xs font-medium text-slate-500">Email</span><span className="mt-1 block truncate font-semibold text-navy">bizstarter10@gmail.com</span></span>
              <Mail size={18} className="shrink-0 text-gold-dark"/>
            </a>
          </aside>
        </form>
        <aside className="relative isolate flex min-h-[34rem] flex-col overflow-hidden rounded-[1.75rem] bg-gradient-to-br from-navy via-[#163956] to-[#1d4c68] p-6 text-white shadow-[0_24px_70px_rgba(16,36,58,0.2)] md:p-8">
          <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 overflow-hidden"><div className="motion-pulse absolute -right-20 -top-20 h-72 w-72 rounded-full bg-gold/15 blur-3xl"/><div className="motion-drift-slow absolute -bottom-20 -left-20 h-64 w-64 rounded-full bg-sky-300/10 blur-3xl"/><div className="motion-orbit absolute right-8 top-12 h-32 w-32 rounded-full border border-dashed border-white/15"/></div>
          <div className="relative"><p className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[.18em] text-gold"><Sparkles size={14}/> Small steps, real momentum</p><h2 className="mt-3 max-w-sm text-2xl leading-tight text-white md:text-3xl">Make room for your next big idea.</h2><p className="mt-3 max-w-md text-sm leading-6 text-slate-300">Build a stronger foundation with simple tools that help you spend less time on admin and more time moving forward.</p></div>
          <div className="relative my-8 flex flex-1 items-center justify-center">
            <div aria-hidden="true" className="absolute h-64 w-64 rounded-full border border-white/10 motion-orbit"/>
            <div aria-hidden="true" className="absolute h-48 w-48 rounded-full border border-dashed border-gold/30 motion-orbit" style={{ animationDirection: 'reverse' }}/>
            <div className="motion-drift relative w-full max-w-sm rounded-2xl border border-white/15 bg-white/[.09] p-5 shadow-2xl backdrop-blur-md">
              <div className="flex items-center justify-between"><div><p className="text-xs text-slate-300">Your business toolkit</p><p className="mt-1 text-lg font-bold text-white">One clear step at a time</p></div><span className="rounded-xl bg-gold/20 p-2.5 text-gold"><Sparkles size={19}/></span></div>
              <div className="mt-5 space-y-3">{[['Price with confidence', 'Profit & break-even tools'], ['Create polished documents', 'Invoices, receipts & quotes'], ['Keep growing', 'Sales, stock & customers']].map(([title, detail], i) => <div key={title} className={`motion-rise ${['motion-delay-1', 'motion-delay-2', 'motion-delay-3'][i]} flex items-center gap-3 rounded-xl bg-white/[.07] p-3`}><span className="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-emerald-400/15 text-emerald-300"><CheckCircle2 size={17}/></span><span><span className="block text-sm font-semibold text-white">{title}</span><span className="mt-0.5 block text-xs text-slate-300">{detail}</span></span></div>)}</div>
              <div className="mt-5 flex items-center gap-2 text-xs text-slate-300"><span className="h-1.5 w-1.5 rounded-full bg-emerald-300 motion-pulse"/> Practical tools, ready when you are</div>
            </div>
          </div>
          <div className="relative rounded-2xl border border-white/15 bg-white/[.07] p-5"><p className="font-bold text-white">Want to access more tools?</p><p className="mt-1 text-sm leading-6 text-slate-300">Sign up to access more tools and keep your business organized as it grows.</p><Link to="/register" className="btn-gold mt-4">Sign up free <ArrowRight size={16}/></Link></div>
        </aside>
      </div>
    </section>
  </>
}
export const Terms = () => <Page title="Terms and Conditions" path="/terms" desc="Terms and conditions for accessing and using BizStarter.">
  <p className="font-semibold text-navy">BizStarter — Simple tools. Smarter business.</p>
  <p><strong>Effective date:</strong> 17 November 2026<br/><strong>Last updated:</strong> 17 November 2026</p>

  <LegalSection title="1. Introduction and Acceptance">
    <p>Welcome to BizStarter.</p>
    <p>These Terms and Conditions ("Terms") govern your access to and use of BizStarter, a digital business management platform sponsored by <strong>CodeKing</strong>, under the CodeKing brand.</p>
    <p>By accessing, registering for or using BizStarter, you agree to comply with these Terms and our Privacy Policy.</p>
    <p>If you do not agree with these Terms, you should not use the platform.</p>
  </LegalSection>

  <LegalSection title="2. About BizStarter">
    <p>BizStarter is a digital business management platform designed to help entrepreneurs, freelancers, startups and small businesses manage their business activities, organize financial records and make informed decisions.</p>
    <p>BizStarter is proudly sponsored by <strong>CodeKing</strong>, a technology brand supporting the development and growth of the platform.</p>
    <p>For privacy, legal or general enquiries, contact us at <a className="font-semibold text-navy underline" href="mailto:bizstarter10@gmail.com">bizstarter10@gmail.com</a>.</p>
    <p>Depending on availability, features may include:</p>
    <LegalList items={['Invoice generation.', 'Receipt generation.', 'Quotation generation.', 'Profit, markup and discount calculators.', 'VAT and break-even calculators.', 'Sales and expense tracking.', 'Inventory management.', 'Customer records.', 'Business reports and financial summaries.', 'Other business productivity tools.']}/>
    <p>Some features may be introduced, modified or discontinued as the platform develops.</p>
  </LegalSection>

  <LegalSection title="3. Eligibility and User Accounts">
    <p>You may use BizStarter's publicly accessible tools without creating an account where registration is not required.</p>
    <p>Certain business management features require you to register and maintain an account.</p>
    <p>When creating an account, you agree to:</p>
    <LegalList items={['Provide accurate and complete information.', 'Use an email address that you control.', 'Keep your login credentials confidential.', 'Maintain the security of your account.', 'Notify us promptly if you suspect unauthorized access.', 'Accept responsibility for activities carried out through your account, subject to applicable law.']}/>
    <p>You must not impersonate another person, create accounts using false information or attempt to access another user's account without authorization.</p>
    <p>We reserve the right to restrict or suspend accounts where we reasonably believe these Terms have been violated.</p>
  </LegalSection>

  <LegalSection title="4. Free Access and Future Pricing">
    <p>BizStarter's initial offering is designed to provide free access to its available tools and business management features.</p>
    <p>We currently do not require users to pay a subscription fee to access the free services.</p>
    <p>We may introduce optional paid features, subscription plans or additional services in the future. If we do, the applicable pricing, billing terms and service conditions will be communicated before those paid services become available.</p>
    <p>We will not charge users for a paid service without providing the applicable payment terms and obtaining any required authorization.</p>
  </LegalSection>

  <LegalSection title="5. Acceptable Use">
    <p>You agree to use BizStarter responsibly and only for lawful purposes.</p>
    <p>You must not:</p>
    <LegalList items={['Use the platform to commit fraud or engage in unlawful activities.', 'Enter information that you are not authorized to use or process.', "Attempt to gain unauthorized access to accounts, systems or databases.", 'Distribute malicious software or harmful code.', 'Interfere with the security, availability or performance of the platform.', 'Reverse engineer, copy or exploit protected parts of the platform without authorization.', 'Use the platform to transmit unlawful, misleading or fraudulent documents.', 'Abuse, disrupt or misuse any available feature.', 'Use automated methods to overload or interfere with the platform.']}/>
    <p>We may investigate suspected misuse and take appropriate action, including restricting access where necessary.</p>
  </LegalSection>

  <LegalSection title="6. Your Business Records and Responsibilities">
    <p>You remain the owner of the business information and content you submit to BizStarter, subject to any third-party rights that may apply.</p>
    <p>You are responsible for:</p>
    <LegalList items={['Ensuring the accuracy of information entered into the platform.', 'Reviewing invoices, receipts, quotations and reports before using or sharing them.', 'Maintaining appropriate business and financial records.', 'Ensuring that your business activities comply with applicable laws.', 'Obtaining any permissions required to store or process customer information.', 'Keeping independent copies of important business records.']}/>
    <p>BizStarter provides tools to organize business information. It does not independently verify the accuracy, legality or completeness of information entered by users.</p>
  </LegalSection>

  <LegalSection title="7. Financial and Business Disclaimer">
    <p>BizStarter is a business productivity and record-keeping platform.</p>
    <p>It is not:</p>
    <LegalList items={['A bank or financial institution.', 'A lending or credit provider.', 'A payment processor or payment institution.', 'A tax authority or tax filing service.', 'A licensed accounting or auditing firm.', 'A provider of guaranteed investment or financial advice.']}/>
    <p>Calculations, reports and summaries generated by BizStarter are provided for general informational and business-management purposes.</p>
    <p>Although we aim to provide useful and accurate tools, results may depend on the information entered by users, calculation assumptions, applicable rates and individual business circumstances.</p>
    <p>You are responsible for verifying calculations and seeking qualified professional advice where necessary, particularly for tax, accounting, legal and financial decisions.</p>
    <p>BizStarter does not guarantee that using the platform will increase revenue, profitability, creditworthiness or access to financial services.</p>
  </LegalSection>

  <LegalSection title="8. Invoices, Receipts and Quotations">
    <p>BizStarter may allow users to generate invoices, receipts and quotations.</p>
    <p>Users are responsible for:</p>
    <LegalList items={['Entering accurate seller and customer details.', 'Ensuring that prices, quantities, taxes and descriptions are correct.', 'Reviewing generated documents before distribution.', 'Ensuring that documents comply with applicable business and legal requirements.']}/>
    <p>Generating a document through BizStarter does not independently establish that a transaction occurred, that payment was received or that a document satisfies every legal or regulatory requirement.</p>
  </LegalSection>

  <LegalSection title="9. Intellectual Property">
    <p>BizStarter's platform, branding, logos, designs, software, website content, layout and original materials are owned by or licensed to the platform operator, except where otherwise stated.</p>
    <p>You may use the platform for its intended purposes, but you may not reproduce, distribute, modify, sell or commercially exploit our protected materials without prior written permission.</p>
    <p>Nothing in these Terms transfers ownership of BizStarter's intellectual property to users.</p>
    <p>You retain ownership of the business information and content you provide, while granting us the limited permission necessary to host, process, display and otherwise use that content to operate and provide the services.</p>
  </LegalSection>

  <LegalSection title="10. Third-Party Services">
    <p>BizStarter may rely on external service providers for hosting, infrastructure, email delivery, storage, security and other operational functions.</p>
    <p>These services may be governed by their own terms and policies.</p>
    <p>We are not responsible for independent third-party services or interruptions caused by providers outside our reasonable control. However, we will take reasonable steps to maintain the availability and proper operation of BizStarter.</p>
  </LegalSection>

  <LegalSection title="11. Platform Availability and Changes">
    <p>We aim to keep BizStarter accessible and functional, but we do not guarantee uninterrupted or error-free availability.</p>
    <p>We may:</p>
    <LegalList items={['Perform scheduled maintenance.', 'Update or improve features.', "Modify the platform's design or functionality.", 'Temporarily suspend services for security or technical reasons.', 'Discontinue features where reasonably necessary.']}/>
    <p>Where practicable, we will take reasonable steps to notify users of significant changes or interruptions.</p>
  </LegalSection>

  <LegalSection title="12. Account Suspension and Termination">
    <p>We may suspend, restrict or terminate access to an account if:</p>
    <LegalList items={['A user materially violates these Terms.', 'An account is involved in fraud, abuse or unlawful activity.', 'Continued access creates a security or operational risk.', 'We are required to do so by law or a competent authority.']}/>
    <p>You may stop using BizStarter and request account closure at any time.</p>
    <p>Where appropriate and legally permitted, we may provide notice and an opportunity to address a violation before taking action.</p>
    <p>Account closure may result in loss of access to associated business records. Users should preserve important information before closing their accounts.</p>
  </LegalSection>

  <LegalSection title="13. Limitation of Liability">
    <p>To the maximum extent permitted by applicable law, BizStarter and its operator shall not be liable for indirect, incidental, special or consequential losses arising from the use of, inability to use or reliance on the platform.</p>
    <p>This may include business interruption, loss of profits, loss of opportunities or loss of data, subject to applicable legal limitations.</p>
    <p>We do not guarantee that the platform will meet every user's business requirements or that information entered by users will always produce accurate business outcomes.</p>
    <p>Nothing in these Terms excludes or limits liability where such exclusion or limitation is prohibited by applicable law, including liability that cannot lawfully be excluded.</p>
  </LegalSection>

  <LegalSection title="14. Indemnity">
    <p>To the extent permitted by applicable law, you agree to be responsible for claims, losses or liabilities arising from your unlawful use of BizStarter, your violation of these Terms or your infringement of another person's rights.</p>
    <p>This provision does not apply to the extent that a claim results from our own unlawful conduct or liability that cannot legally be transferred to you.</p>
  </LegalSection>

  <LegalSection title="15. Privacy and Data Protection">
    <p>Your use of BizStarter is also governed by our <Link className="font-semibold text-navy underline" to="/privacy">Privacy Policy</Link>.</p>
    <p>By using the platform, you acknowledge that personal information may be processed as described in that policy and in accordance with applicable data protection requirements.</p>
    <p>You are responsible for ensuring that any personal information about your customers or other individuals that you submit to BizStarter has been collected and provided lawfully.</p>
  </LegalSection>

  <LegalSection title="16. Changes to These Terms">
    <p>We may revise these Terms from time to time to reflect changes in the platform, our services, business operations or applicable legal requirements.</p>
    <p>Updated Terms will be published on this page with a revised effective date.</p>
    <p>Where changes materially affect users, we will take reasonable steps to provide notice.</p>
    <p>Your continued use of BizStarter after updated Terms take effect constitutes acceptance of the revised Terms, to the extent permitted by applicable law.</p>
  </LegalSection>

  <LegalSection title="17. Governing Law and Dispute Resolution">
    <p>These Terms shall be governed by the laws of the Federal Republic of Nigeria, subject to applicable mandatory legal requirements.</p>
    <p>If a dispute arises, we encourage users to contact us first so that we can attempt to resolve the matter through good-faith communication.</p>
    <p>Where an informal resolution is unsuccessful, disputes may be referred to the competent courts or other lawful dispute-resolution mechanisms in Nigeria.</p>
  </LegalSection>

  <LegalSection title="18. Severability">
    <p>If any provision of these Terms is found to be unlawful, invalid or unenforceable, the remaining provisions shall continue to apply to the extent permitted by law.</p>
  </LegalSection>

  <LegalSection title="19. Contact Information">
    <p>For questions, complaints or requests relating to these Terms, contact:</p>
    <p><strong>Platform:</strong> BizStarter<br/><strong>Brand:</strong> CodeKing<br/><strong>Email:</strong> <a className="font-semibold text-navy underline" href="mailto:bizstarter10@gmail.com">bizstarter10@gmail.com</a></p>
    <p>Thank you for choosing BizStarter.</p>
    <p className="font-semibold text-navy">BizStarter — Simple tools. Smarter business.</p>
  </LegalSection>
</Page>

export const Privacy = () => <Page title="Privacy Policy" path="/privacy" desc="How BizStarter collects, uses and protects your information.">
  <p className="font-semibold text-navy">BizStarter — Simple tools. Smarter business.</p>
  <p><strong>Effective date:</strong> 17 November 2026<br/><strong>Last updated:</strong> 17 November 2026</p>

  <LegalSection title="1. Introduction">
    <p>Welcome to BizStarter ("we", "our", "us" or the "Platform").</p>
    <p>BizStarter is a digital business management platform sponsored by <strong>CodeKing</strong>, under the CodeKing brand. Our platform provides accessible digital tools that help entrepreneurs, freelancers, startups and small businesses manage their business activities, organize financial records and make informed decisions.</p>
    <p>We respect your privacy and are committed to protecting the personal information entrusted to us. This Privacy Policy explains what information we collect, why we collect it, how we use and protect it, when we share it, and the rights available to you.</p>
    <p>This Policy is intended to operate in accordance with applicable data protection laws, including the Nigeria Data Protection Act 2023.</p>
    <p>By accessing or using BizStarter, you acknowledge that you have read this Privacy Policy.</p>
  </LegalSection>

  <LegalSection title="2. Information We Collect">
    <p>Depending on how you use BizStarter, we may collect the following categories of information:</p>
    <h3 className="mt-4 font-bold text-navy">A. Account and Personal Information</h3>
    <p>When you register for an account, we may collect:</p>
    <LegalList items={['Full name.', 'Email address.', 'Password in securely hashed form.', 'Account preferences and settings.', 'Account verification and security information.']}/>
    <h3 className="mt-4 font-bold text-navy">B. Business Information</h3>
    <p>When you use our business management features, you may provide:</p>
    <LegalList items={['Business name and contact information.', 'Business address and logo.', 'Business currency and preferences.', 'Business category or description.']}/>
    <h3 className="mt-4 font-bold text-navy">C. Financial and Transaction Records</h3>
    <p>To provide business management functionality, we may process information you enter, including:</p>
    <LegalList items={['Sales and revenue records.', 'Business expenses.', 'Product and inventory information.', 'Customer details.', 'Invoices, receipts and quotations.', 'Payment records and outstanding balances.', 'Financial calculations and business reports.']}/>
    <p>BizStarter is not a bank or payment institution. We do not provide banking, lending or credit-scoring services.</p>
    <h3 className="mt-4 font-bold text-navy">D. Technical and Usage Information</h3>
    <p>When you access our platform, we may collect technical information such as:</p>
    <LegalList items={['IP address.', 'Browser type and device information.', 'Operating system.', 'Access times and usage activity.', 'Error logs and diagnostic information.', 'Security and authentication logs.']}/>
    <p>While you are signed in, we record the most recent date and time of authenticated platform activity. Tool views and document downloads may also be associated with your account to support account-level activity reporting. Public tool usage without an authenticated account remains anonymous.</p>
    <h3 className="mt-4 font-bold text-navy">E. Communications</h3>
    <p>If you contact us, we may retain your name, email address, message and other information you voluntarily provide.</p>
  </LegalSection>

  <LegalSection title="3. How We Use Your Information">
    <p>We process information for legitimate and specified purposes, including:</p>
    <LegalList items={['Creating and managing user accounts.', 'Authenticating users and protecting accounts.', 'Providing business management tools and services.', 'Generating invoices, receipts, quotations and reports.', 'Saving and organizing business records.', 'Providing account-level activity summaries to platform administrators.', 'Sending account verification and password-reset emails.', 'Sending important service and security notifications.', 'Responding to support requests.', 'Maintaining, improving and troubleshooting the platform.', 'Detecting fraud, abuse and unauthorized access.', 'Complying with applicable legal obligations.']}/>
    <p>We do not sell your personal information.</p>
  </LegalSection>

  <LegalSection title="4. Legal Basis for Processing">
    <p>Where required by applicable law, we process personal information based on one or more lawful grounds, including:</p>
    <LegalList items={[
      <><strong>Contract:</strong> Processing necessary to provide the services you request.</>,
      <><strong>Consent:</strong> Where you have voluntarily agreed to a particular processing activity.</>,
      <><strong>Legal obligation:</strong> Where processing is necessary to comply with applicable laws.</>,
      <><strong>Legitimate interests:</strong> Where processing is necessary for legitimate operational, security or service-improvement purposes and does not override your rights.</>
    ]}/>
    <p>Where we rely on consent, you may withdraw it, subject to applicable legal requirements. Withdrawal does not affect processing that was lawfully carried out before withdrawal.</p>
  </LegalSection>

  <LegalSection title="5. How We Share Information">
    <p>We do not sell or rent personal information to third parties.</p>
    <p>We may share information with trusted service providers where necessary to operate BizStarter, including:</p>
    <LegalList items={[
      <><strong>Hosting and infrastructure providers:</strong> To host the application and maintain its availability.</>,
      <><strong>Database and storage providers:</strong> To securely store and manage platform information.</>,
      <><strong>Email delivery providers:</strong> To deliver verification emails, password-reset messages and service notifications.</>,
      <><strong>Security and monitoring providers:</strong> To protect the platform and identify technical problems.</>,
      <><strong>Professional advisers and authorities:</strong> Where disclosure is legally required or necessary to protect our rights and users.</>
    ]}/>
    <p>Our service providers are expected to process information only for authorized purposes and subject to appropriate confidentiality and security obligations.</p>
    <p>Where applicable, we take appropriate steps to ensure that personal information transferred outside Nigeria receives protection in accordance with applicable data protection requirements.</p>
  </LegalSection>

  <LegalSection title="6. Business and Customer Information">
    <p>BizStarter allows users to enter information relating to their own businesses and customers.</p>
    <p>You are responsible for ensuring that you have the necessary authority and lawful basis to enter, upload, store or otherwise process another person's personal information through the platform.</p>
    <p>You should only enter information that is relevant and necessary for your business activities. You should not upload sensitive personal information unless the platform expressly supports that processing and you have a lawful basis to do so.</p>
    <p>We will process such information only as necessary to provide and secure the services, subject to our applicable legal obligations.</p>
  </LegalSection>

  <LegalSection title="7. Data Security">
    <p>We take reasonable technical and organizational measures to protect information against unauthorized access, alteration, disclosure, loss or destruction.</p>
    <p>These measures may include:</p>
    <LegalList items={['Password hashing and secure authentication.', 'Access controls and authorization.', 'Secure communications.', 'Database security measures.', 'Monitoring and security logging.', 'Appropriate backup and recovery procedures.']}/>
    <p>However, no online platform or electronic storage system can be guaranteed to be completely secure. Users should protect their login credentials and notify us promptly if they suspect unauthorized access to their accounts.</p>
  </LegalSection>

  <LegalSection title="8. Data Retention">
    <p>We retain personal information only for as long as reasonably necessary to fulfil the purposes for which it was collected, provide our services, resolve disputes, maintain security and comply with applicable legal obligations.</p>
    <p>When information is no longer required, we will take reasonable steps to delete, anonymize or securely dispose of it, subject to lawful retention requirements and legitimate backup or security needs.</p>
  </LegalSection>

  <LegalSection title="9. Cookies and Similar Technologies">
    <p>BizStarter may use cookies or similar technologies to:</p>
    <LegalList items={['Maintain login sessions.', 'Support essential platform functionality.', 'Remember user preferences.', 'Improve platform security and performance.', 'Understand platform usage where analytics are implemented.']}/>
    <p>You can manage cookies through your browser settings. Disabling essential cookies may affect certain platform features.</p>
    <p>Where applicable, we will request consent before using non-essential cookies or similar tracking technologies.</p>
  </LegalSection>

  <LegalSection title="10. Your Data Protection Rights">
    <p>Subject to applicable law, you may have the right to:</p>
    <LegalList items={['Request access to your personal information.', 'Request correction of inaccurate or incomplete information.', 'Request deletion of personal information.', 'Request restriction of certain processing activities.', 'Object to certain processing activities.', 'Request a copy of your information in a portable format where applicable.', 'Withdraw consent where processing is based on consent.', 'Lodge a complaint with the Nigeria Data Protection Commission.']}/>
    <p>To exercise these rights, contact us using the details provided below. We may need to verify your identity before processing certain requests.</p>
  </LegalSection>

  <LegalSection title="11. Account Closure and Data Deletion">
    <p>You may request the closure of your BizStarter account and deletion of associated personal information by contacting us.</p>
    <p>We will review and process requests in accordance with applicable data protection requirements. Some records may need to be retained where required by law or for legitimate security, dispute-resolution or record-keeping purposes.</p>
    <p>Deleting your account may affect your ability to access business records and other information associated with it. You should export or otherwise preserve any records you need before requesting account closure.</p>
  </LegalSection>

  <LegalSection title="12. Children's Privacy">
    <p>BizStarter is designed for entrepreneurs, business owners and individuals managing business activities. It is not intended to collect personal information from children in circumstances prohibited by applicable law.</p>
    <p>If we become aware that personal information has been collected unlawfully from a child, we will take appropriate steps to address the situation.</p>
  </LegalSection>

  <LegalSection title="13. Third-Party Websites and Services">
    <p>BizStarter may contain links to external websites or services. Those websites operate independently and have their own privacy policies and practices.</p>
    <p>We are not responsible for the privacy practices, content or security of third-party websites. We encourage users to review their policies before providing personal information.</p>
  </LegalSection>

  <LegalSection title="14. Changes to This Privacy Policy">
    <p>We may update this Privacy Policy to reflect changes in our platform, business operations, technology or legal obligations.</p>
    <p>Where changes are significant, we will take reasonable steps to notify users through the platform, email or another appropriate communication channel.</p>
    <p>The latest version will be published on this page with its updated effective date.</p>
  </LegalSection>

  <LegalSection title="15. Contact Us">
    <p>If you have questions, concerns or requests relating to this Privacy Policy or the handling of your personal information, contact us:</p>
    <p><strong>Platform:</strong> BizStarter<br/><strong>Brand:</strong> CodeKing<br/><strong>Email:</strong> bizstarter10@gmail.com<br/></p>
    <p className="font-semibold text-navy">Your privacy matters to us. Thank you for trusting BizStarter.</p>
  </LegalSection>
</Page>
