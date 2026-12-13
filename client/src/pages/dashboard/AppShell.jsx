import { useState } from 'react'
import { NavLink, Outlet, Link, useNavigate, useLocation } from 'react-router-dom'
import { Menu, X, LayoutDashboard, ShoppingCart, Receipt, Boxes, Users, FileText, FileSignature, BarChart3, Settings, LogOut, Calculator } from 'lucide-react'
import { useAuth } from '../../context/AuthContext.jsx'
import NotificationsBell from '../../components/layout/NotificationsBell.jsx'
import CodeKingCredit from '../../components/layout/CodeKingCredit.jsx'
import NoIndex from '../../components/common/NoIndex.jsx'
import logo from '../../assets/logo.png'
export const NAV = [['/app', 'Dashboard', LayoutDashboard], ['/app/sales', 'Sales', ShoppingCart], ['/app/expenses', 'Expenses', Receipt], ['/app/inventory', 'Inventory', Boxes],
  ['/app/customers', 'Customers', Users], ['/app/invoices', 'Invoices', FileText], ['/app/quotations', 'Quotations', FileSignature], ['/app/reports', 'Reports', BarChart3], ['/app/tools', 'Calculators', Calculator], ['/app/settings', 'Settings', Settings]]

export default function AppShell() {
  const { user, business, logout } = useAuth(), nav = useNavigate(), location = useLocation(), [open, setOpen] = useState(false)
  const item = ({ isActive }) => `flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold transition-colors ${isActive ? 'bg-navy text-white shadow-sm' : 'text-slate-600 hover:bg-slate-100 hover:text-navy'}`
  const links = <nav aria-label="App" className="space-y-1">{NAV.map(([to, t, Icon]) => <NavLink key={to} to={to} end={to === '/app'} onClick={() => setOpen(false)} className={item}><Icon size={18}/>{t}</NavLink>)}</nav>
  return <div className="min-h-screen bg-slate-50/70 lg:flex"><NoIndex/>
    <aside className="hidden w-64 shrink-0 border-r border-slate-200/70 bg-white p-5 lg:block"><Link to="/" className="mb-7 inline-flex rounded-lg"><img src={logo} alt="BizStarter" className="h-16 w-32 object-cover"/></Link>{links}<CodeKingCredit/></aside>
    <div className="flex-1">
      <header className="sticky top-0 z-20 flex items-center justify-between border-b border-slate-200/70 bg-white/90 px-4 py-3 backdrop-blur-xl md:px-6">
        <div className="flex items-center gap-3"><button className="lg:hidden" aria-label="Toggle menu" aria-expanded={open} onClick={() => setOpen(!open)}>{open ? <X/> : <Menu/>}</button>
          <div><p className="text-sm font-bold text-navy">{user?.name}</p><p className="text-sm font-semibold text-slate-700">{business?.name}</p><p className="text-xs text-slate-500">{business?.currency} · {user?.email}</p></div></div>
        <div className="flex items-center gap-2"><NotificationsBell/><button className="btn-outline" onClick={async () => { await logout(); nav('/') }}><LogOut size={16}/>Log out</button></div></header>
      {open && <div className="border-b border-slate-100 bg-white p-4 shadow-lg lg:hidden">{links}<CodeKingCredit/></div>}
      <main className="mx-auto max-w-7xl p-4 md:p-8"><div key={location.pathname} className="page-enter"><Outlet/></div></main></div></div>
}
