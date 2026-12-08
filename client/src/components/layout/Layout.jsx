import { useState } from 'react'
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom'
import { ArrowRight, ArrowUpRight, Calculator, Mail, Menu, Sparkles, X } from 'lucide-react'
import { useAuth } from '../../context/AuthContext.jsx'
import logo from '../../assets/logo.png'
const links = [['/', 'Home'], ['/tools', 'Free Tools'], ['/about', 'About'], ['/contact', 'Contact']]

export default function Layout() {
  const [open, setOpen] = useState(false), location = useLocation()
  const { user } = useAuth()
  const cls = ({ isActive }) => `group relative block rounded-lg px-2 py-2 text-sm font-semibold transition duration-200 hover:-translate-y-0.5 ${isActive ? 'text-navy' : 'text-slate-600 hover:text-navy'} after:absolute after:bottom-0 after:left-2 after:right-2 after:h-0.5 after:origin-left after:scale-x-0 after:rounded-full after:bg-gold after:transition-transform after:duration-200 hover:after:scale-x-100 ${isActive ? 'after:scale-x-100' : ''}`
  return (<div className="flex min-h-screen flex-col">
    <header className="sticky top-0 z-30 border-b border-slate-200/70 bg-white/90 shadow-[0_4px_20px_rgba(16,36,58,0.04)] backdrop-blur-xl">
      <nav className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 md:px-6" aria-label="Main">
        <Link to="/" className="shrink-0 rounded-lg transition duration-200 hover:-translate-y-0.5 hover:drop-shadow-md" aria-label="BizStarter home"><img src={logo} alt="BizStarter" className="h-16 w-32 object-cover md:h-[4.5rem] md:w-36"/></Link>
        <div className="hidden items-center gap-7 md:flex">
          {links.map(([to, t]) => <NavLink key={to} to={to} end={to === '/'} className={cls}>{t}</NavLink>)}
          {!user && <Link to="/login" className="rounded-lg px-2 py-2 text-sm font-semibold text-navy transition duration-200 hover:-translate-y-0.5 hover:text-gold-dark">Log in</Link>}
          {user ? <Link to={user.role === 'SUPER_ADMIN' ? '/admin/dashboard' : '/app'} className="btn-primary">Dashboard <ArrowUpRight size={16}/></Link> : <Link to="/register" className="btn-primary">Get Started <ArrowUpRight size={16}/></Link>}</div>
        <button className="rounded-xl border border-slate-200 p-2 text-navy transition duration-200 hover:-translate-y-0.5 hover:border-gold/50 hover:bg-gold/10 hover:shadow-sm active:translate-y-0 md:hidden" aria-label="Toggle menu" aria-expanded={open} onClick={() => setOpen(!open)}>{open ? <X size={21}/> : <Menu size={21}/>}</button>
      </nav>
      {open && <nav aria-label="Mobile" className="space-y-2 border-t border-slate-100 bg-white px-4 py-4 shadow-lg md:hidden">
        {links.map(([to, t]) => <NavLink key={to} to={to} end={to === '/'} onClick={() => setOpen(false)} className={cls}>{t}</NavLink>)}
        <div className="flex gap-3 border-t border-slate-100 pt-4">
          {!user && <Link to="/login" onClick={() => setOpen(false)} className="btn-outline flex-1">Log in</Link>}
          {user ? <Link to={user.role === 'SUPER_ADMIN' ? '/admin/dashboard' : '/app'} onClick={() => setOpen(false)} className="btn-primary flex-1">Dashboard</Link> : <Link to="/register" onClick={() => setOpen(false)} className="btn-primary flex-1">Get Started <ArrowUpRight size={16}/></Link>}
        </div></nav>}
    </header>
    <main className="flex-1"><div key={location.pathname} className="page-enter"><Outlet/></div></main>
    <footer className="relative isolate overflow-hidden bg-navy-dark text-slate-300">
      <div aria-hidden="true" className="pointer-events-none absolute -right-32 -top-40 -z-10 h-96 w-96 rounded-full bg-gold/10 blur-3xl"/>
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-12 md:grid-cols-2 md:px-6 md:py-16 lg:grid-cols-[1.25fr_.8fr_1fr_1.2fr]">
        <div>
          <Link to="/" className="group inline-flex rounded-xl bg-white px-2 py-1 transition duration-200 hover:-translate-y-0.5 hover:shadow-lg"><img src={logo} alt="BizStarter" className="h-16 w-32 object-cover"/></Link>
          <p className="mt-4 max-w-xs text-sm leading-6 text-slate-400">Simple tools to help you run your business with more confidence. Start small, stay organized and keep growing.</p>
          <div className="mt-5 inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[.04] px-3 py-1.5 text-xs font-medium text-slate-300"><Sparkles size={14} className="text-gold"/> Simple tools. Smarter business.</div>
        </div>
        <div>
          <h2 className="text-sm font-bold uppercase tracking-[.14em] text-white">Explore</h2>
          <ul className="mt-4 space-y-3 text-sm">
            {[['/tools', 'Free tools'], ['/features', 'Features'], ['/pricing', 'Pricing'], ['/about', 'About us']].map(([to, label]) => <li key={to}><Link className="group inline-flex items-center gap-1 transition-colors hover:text-gold" to={to}>{label}<ArrowRight size={13} className="-translate-x-1 opacity-0 transition-all group-hover:translate-x-0 group-hover:opacity-100"/></Link></li>)}
          </ul>
        </div>
        <div>
          <h2 className="text-sm font-bold uppercase tracking-[.14em] text-white">Popular tools</h2>
          <ul className="mt-4 space-y-3 text-sm">
            {[['/tools/invoice-generator', 'Invoice generator'], ['/tools/receipt-generator', 'Receipt generator'], ['/tools/profit-calculator', 'Profit calculator'], ['/tools/vat-calculator', 'VAT calculator']].map(([to, label]) => <li key={to}><Link className="group inline-flex items-center gap-2 transition-colors hover:text-gold" to={to}><Calculator size={14} className="text-gold/70 transition-colors group-hover:text-gold"/>{label}</Link></li>)}
          </ul>
        </div>
        <div>
          <h2 className="text-sm font-bold uppercase tracking-[.14em] text-white">Let’s keep in touch</h2>
          <p className="mt-4 text-sm leading-6 text-slate-400">Have a question or need a custom website, software or business automation?</p>
          <Link to="/contact" className="group mt-4 inline-flex items-center gap-2 rounded-xl border border-white/15 bg-white/[.05] px-4 py-2.5 text-sm font-semibold text-white transition duration-200 hover:-translate-y-0.5 hover:border-gold/50 hover:bg-white/10 hover:shadow-lg"><Mail size={16} className="text-gold"/> Contact our team <ArrowUpRight size={15} className="transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"/></Link>
          {!user && <p className="mt-4 text-xs text-slate-500">Already using BizStarter? <Link to="/login" className="font-semibold text-gold underline-offset-4 hover:underline">Log in</Link></p>}
        </div>
      </div>
      <div className="border-t border-white/10">
        <div className="mx-auto flex max-w-7xl flex-col gap-3 px-4 py-5 text-xs text-slate-500 sm:flex-row sm:items-center sm:justify-between md:px-6">
          <p>© {new Date().getFullYear()} BizStarter. All rights reserved.</p>
          <div className="flex flex-wrap items-center gap-x-5 gap-y-2"><Link className="transition-colors hover:text-gold" to="/privacy">Privacy</Link><Link className="transition-colors hover:text-gold" to="/terms">Terms</Link><p>Built by <a className="font-semibold text-gold transition-opacity hover:opacity-80" href={import.meta.env.VITE_CODEKING_URL || 'https://codeking-six.vercel.app/'} target="_blank" rel="noreferrer">CodeKing</a></p></div>
        </div>
      </div>
    </footer></div>)
}
