import { lazy, Suspense, useLayoutEffect } from 'react'
import { Routes, Route, Navigate, useLocation } from 'react-router-dom'
import Layout from './components/layout/Layout.jsx'
import Placeholder from './pages/public/Placeholder.jsx'
import AppShell, { NAV } from './pages/dashboard/AppShell.jsx'
import { RequireAuth, RequireBusiness, RequireAdmin, GuestOnly } from './routes/guards.jsx'

const Home = lazy(() => import('./pages/public/Home.jsx'))
const ToolsDirectory = lazy(() => import('./pages/public/ToolsDirectory.jsx'))
const ToolPage = lazy(() => import('./features/tools/ToolPage.jsx'))
const lazyNamed = (load, name) => lazy(() => load().then(module => ({ default: module[name] })))
const BusinessCalculator = lazyNamed(() => import('./features/tools/BusinessCalculators.jsx'), 'BusinessCalculator')
const CalculatorDirectory = lazyNamed(() => import('./features/tools/BusinessCalculators.jsx'), 'CalculatorDirectory')
const Features = lazyNamed(() => import('./pages/public/StaticPages.jsx'), 'Features')
const Pricing = lazyNamed(() => import('./pages/public/StaticPages.jsx'), 'Pricing')
const About = lazyNamed(() => import('./pages/public/StaticPages.jsx'), 'About')
const Contact = lazyNamed(() => import('./pages/public/StaticPages.jsx'), 'Contact')
const Privacy = lazyNamed(() => import('./pages/public/StaticPages.jsx'), 'Privacy')
const Terms = lazyNamed(() => import('./pages/public/StaticPages.jsx'), 'Terms')
const Login = lazyNamed(() => import('./pages/auth/AuthPages.jsx'), 'Login')
const Register = lazyNamed(() => import('./pages/auth/AuthPages.jsx'), 'Register')
const ForgotPassword = lazyNamed(() => import('./pages/auth/AuthPages.jsx'), 'ForgotPassword')
const ResetPassword = lazyNamed(() => import('./pages/auth/AuthPages.jsx'), 'ResetPassword')
const Onboarding = lazy(() => import('./pages/dashboard/Onboarding.jsx'))
const ModulePage = lazyNamed(() => import('./pages/dashboard/AppPages.jsx'), 'ModulePage')
const Settings = lazyNamed(() => import('./pages/dashboard/AppPages.jsx'), 'Settings')
const Dashboard = lazy(() => import('./features/reports/Dashboard.jsx'))
const SalesList = lazyNamed(() => import('./features/sales/SalesPages.jsx'), 'SalesList')
const SaleForm = lazyNamed(() => import('./features/sales/SalesPages.jsx'), 'SaleForm')
const SaleDetail = lazyNamed(() => import('./features/sales/SalesPages.jsx'), 'SaleDetail')
const ExpensesPage = lazy(() => import('./features/expenses/ExpensesPage.jsx'))
const InventoryPage = lazy(() => import('./features/inventory/InventoryPage.jsx'))
const CustomersList = lazyNamed(() => import('./features/customers/CustomersPages.jsx'), 'CustomersList')
const CustomerProfile = lazyNamed(() => import('./features/customers/CustomersPages.jsx'), 'CustomerProfile')
const DocList = lazyNamed(() => import('./features/documents/DocPages.jsx'), 'DocList')
const DocForm = lazyNamed(() => import('./features/documents/DocPages.jsx'), 'DocForm')
const DocDetail = lazyNamed(() => import('./features/documents/DocPages.jsx'), 'DocDetail')
const ReportsPage = lazy(() => import('./features/reports/ReportsPage.jsx'))
const AdminShell = lazy(() => import('./pages/admin/AdminShell.jsx'))
const AdminDashboard = lazyNamed(() => import('./pages/admin/AdminPages.jsx'), 'AdminDashboard')
const AdminUsers = lazyNamed(() => import('./pages/admin/AdminPages.jsx'), 'AdminUsers')
const AdminUserActivity = lazyNamed(() => import('./pages/admin/AdminPages.jsx'), 'AdminUserActivity')
const AdminBusinesses = lazyNamed(() => import('./pages/admin/AdminPages.jsx'), 'AdminBusinesses')
const AdminTools = lazyNamed(() => import('./pages/admin/AdminPages.jsx'), 'AdminTools')
const AdminSubscriptions = lazyNamed(() => import('./pages/admin/AdminPages.jsx'), 'AdminSubscriptions')
const AdminActivity = lazyNamed(() => import('./pages/admin/AdminPages.jsx'), 'AdminActivity')
const AdminSettings = lazyNamed(() => import('./pages/admin/AdminPages.jsx'), 'AdminSettings')

function ScrollToTop() {
  const { pathname } = useLocation()

  useLayoutEffect(() => {
    window.scrollTo(0, 0)
  }, [pathname])

  return null
}

export default function App() {
  return <><ScrollToTop/><Suspense fallback={<div className="grid min-h-screen place-items-center text-sm text-slate-500" role="status">Loading BizStarter…</div>}><Routes>
    <Route element={<Layout/>}>
      <Route index element={<Home/>}/><Route path="tools" element={<ToolsDirectory/>}/><Route path="tools/:slug" element={<ToolPage/>}/>
      <Route path="features" element={<Features/>}/><Route path="pricing" element={<Pricing/>}/><Route path="about" element={<About/>}/><Route path="contact" element={<Contact/>}/>
      <Route path="privacy" element={<Privacy/>}/><Route path="terms" element={<Terms/>}/>
      <Route path="login" element={<GuestOnly><Login/></GuestOnly>}/><Route path="register" element={<GuestOnly><Register/></GuestOnly>}/>
      <Route path="forgot-password" element={<ForgotPassword/>}/><Route path="reset-password" element={<ResetPassword/>}/>
      <Route path="onboarding" element={<RequireAuth><Onboarding/></RequireAuth>}/>
      <Route path="*" element={<Placeholder title="Page not found"/>}/>
    </Route>
    <Route path="admin" element={<RequireAdmin><AdminShell/></RequireAdmin>}><Route index element={<Navigate to="/admin/dashboard" replace/>}/><Route path="dashboard" element={<AdminDashboard/>}/><Route path="users" element={<AdminUsers/>}/><Route path="users/:id/activity" element={<AdminUserActivity/>}/><Route path="businesses" element={<AdminBusinesses/>}/><Route path="tools" element={<AdminTools/>}/><Route path="subscriptions" element={<AdminSubscriptions/>}/><Route path="activity" element={<AdminActivity/>}/><Route path="settings" element={<AdminSettings/>}/><Route path="*" element={<Navigate to="/admin/dashboard" replace/>}/></Route>
    <Route path="app" element={<RequireAuth><RequireBusiness><AppShell/></RequireBusiness></RequireAuth>}>
      <Route index element={<Dashboard/>}/><Route path="settings" element={<Settings/>}/><Route path="sales" element={<SalesList/>}/><Route path="sales/new" element={<SaleForm/>}/><Route path="sales/:id" element={<SaleDetail/>}/><Route path="expenses" element={<ExpensesPage/>}/><Route path="invoices" element={<DocList kind="invoice"/>}/><Route path="invoices/new" element={<DocForm kind="invoice"/>}/><Route path="invoices/:id" element={<DocDetail kind="invoice"/>}/><Route path="invoices/:id/edit" element={<DocForm kind="invoice"/>}/><Route path="quotations" element={<DocList kind="quotation"/>}/><Route path="quotations/new" element={<DocForm kind="quotation"/>}/><Route path="quotations/:id" element={<DocDetail kind="quotation"/>}/><Route path="quotations/:id/edit" element={<DocForm kind="quotation"/>}/><Route path="reports" element={<ReportsPage/>}/><Route path="inventory" element={<InventoryPage/>}/><Route path="customers" element={<CustomersList/>}/><Route path="customers/:id" element={<CustomerProfile/>}/>
      <Route path="tools" element={<CalculatorDirectory/>}/><Route path="tools/:slug" element={<BusinessCalculator/>}/>
      {NAV.slice(1, -1).filter(([to]) => !['/app/sales', '/app/expenses', '/app/inventory', '/app/customers', '/app/invoices', '/app/quotations', '/app/reports', '/app/tools'].includes(to)).map(([to, title]) => <Route key={to} path={to.replace('/app/', '')} element={<ModulePage title={title}/>}/>)}
    </Route>
  </Routes></Suspense></>
}
