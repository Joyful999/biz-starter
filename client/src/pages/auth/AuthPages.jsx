import { useState } from 'react'
import { Link, useNavigate, useLocation, useSearchParams } from 'react-router-dom'
import { useForm } from 'react-hook-form'; import { zodResolver } from '@hookform/resolvers/zod'; import { z } from 'zod'
import { ArrowRight, CheckCircle2, LockKeyhole, Sparkles, TrendingUp } from 'lucide-react'
import { TextField, Alert } from '../../components/forms/Field.jsx'
import Seo from '../../components/common/Seo.jsx'
import { useAuth } from '../../context/AuthContext.jsx'
import { api, apiError } from '../../services/api.js'
import logo from '../../assets/logo.png'

const password = z.string().min(8, 'Use at least 8 characters').max(128).regex(/[A-Za-z]/, 'Include a letter').regex(/\d/, 'Include a number')
const email = z.string().trim().email('Enter a valid email address')
const Shell = ({ title, sub, children, asideTitle = 'A smarter way to grow your business.', asideText = 'Bring your everyday business tools together and make more room for the work you love.', asideLink = '/register', asideLabel = 'Create your free account' }) => <section className="mx-auto max-w-7xl px-4 py-10 md:px-6 md:py-14"><Seo title={`${title} | BizStarter`} description={sub}/>
  <div className="grid items-stretch gap-6 lg:grid-cols-[1.05fr_.95fr]">
    <div className="motion-rise flex flex-col justify-center">
      <div className="mb-5"><Link to="/" className="inline-flex rounded-lg bg-white px-2 py-1 shadow-sm"><img src={logo} alt="BizStarter" className="h-16 w-32 object-cover"/></Link></div>
      <div className="card border-slate-200/80 p-6 shadow-[0_20px_60px_rgba(16,36,58,0.10)] md:p-8">
        <div className="mb-5 inline-flex w-fit items-center gap-2 rounded-full border border-gold/25 bg-[#fffaf0] px-3 py-1.5 text-xs font-bold uppercase tracking-widest text-gold-dark"><Sparkles size={14}/> Welcome to BizStarter</div>
        <h1 className="text-2xl md:text-3xl">{title}</h1><p className="mt-2 text-sm leading-6 text-slate-600">{sub}</p><div className="mt-6">{children}</div>
      </div>
      <p className="mt-4 text-center text-xs text-slate-500">Simple tools. Smarter business.</p>
    </div>
    <aside className="relative isolate flex min-h-[34rem] flex-col overflow-hidden rounded-[1.75rem] bg-gradient-to-br from-navy via-[#163956] to-[#1d4c68] p-6 text-white shadow-[0_24px_70px_rgba(16,36,58,0.2)] md:p-8">
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 overflow-hidden"><div className="motion-pulse absolute -right-20 -top-20 h-72 w-72 rounded-full bg-gold/15 blur-3xl"/><div className="motion-drift-slow absolute -bottom-20 -left-20 h-64 w-64 rounded-full bg-sky-300/10 blur-3xl"/><div className="motion-orbit absolute right-8 top-12 h-32 w-32 rounded-full border border-dashed border-white/15"/></div>
      <div className="relative motion-rise"><p className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[.18em] text-gold"><Sparkles size={14}/> Made for small businesses</p><h2 className="mt-3 max-w-sm text-2xl leading-tight text-white md:text-3xl">{asideTitle}</h2><p className="mt-3 max-w-md text-sm leading-6 text-slate-300">{asideText}</p></div>
      <div className="relative my-8 flex flex-1 items-center justify-center">
        <div aria-hidden="true" className="absolute h-64 w-64 rounded-full border border-white/10 motion-orbit"/>
        <div aria-hidden="true" className="absolute h-48 w-48 rounded-full border border-dashed border-gold/30 motion-orbit" style={{ animationDirection: 'reverse' }}/>
        <div className="motion-drift relative w-full max-w-sm rounded-2xl border border-white/15 bg-white/[.09] p-5 shadow-2xl backdrop-blur-md">
          <div className="flex items-center justify-between"><div><p className="text-xs text-slate-300">Your BizStarter workspace</p><p className="mt-1 text-lg font-bold text-white">A clear view, all in one place</p></div><span className="rounded-xl bg-gold/20 p-2.5 text-gold"><TrendingUp size={19}/></span></div>
          <div className="mt-5 space-y-3">{[['Understand your numbers', 'Useful calculators & estimates'], ['Create business documents', 'Invoices, receipts & quotations'], ['Stay ready to grow', 'Tools for your next steps']].map(([label, detail], i) => <div key={label} className={`motion-rise ${['motion-delay-1', 'motion-delay-2', 'motion-delay-3'][i]} flex items-center gap-3 rounded-xl bg-white/[.07] p-3`}><span className="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-emerald-400/15 text-emerald-300"><CheckCircle2 size={17}/></span><span><span className="block text-sm font-semibold text-white">{label}</span><span className="mt-0.5 block text-xs text-slate-300">{detail}</span></span></div>)}</div>
          <div className="mt-5 flex items-center gap-2 text-xs text-slate-300"><LockKeyhole size={14} className="text-emerald-300"/> Your account, your business journey</div>
        </div>
      </div>
      <div className="relative rounded-2xl border border-white/15 bg-white/[.07] p-5"><p className="font-bold text-white">{asideLink === '/register' ? 'Start your business journey today.' : 'Already have a BizStarter account?'}</p><p className="mt-1 text-sm leading-6 text-slate-300">{asideLink === '/register' ? 'Create a free account and take the next step with your business.' : 'Log in to pick up right where you left off.'}</p><Link to={asideLink} className="btn-gold mt-4">{asideLabel} <ArrowRight size={16}/></Link></div>
    </aside>
  </div></section>
const useSubmit = fn => { const [error, setError] = useState(''); const [ok, setOk] = useState('')
  return { error, ok, run: async v => { setError(''); try { await fn(v, setOk) } catch (e) { setError(apiError(e)) } } } }

export function Login() {
  const { login } = useAuth(), nav = useNavigate(), from = useLocation().state?.from
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm({ resolver: zodResolver(z.object({ email, password: z.string().min(1, 'Enter your password') })) })
  const s = useSubmit(async v => { await login(v); nav(from || '/app', { replace: true }) })
  return <Shell title="Welcome back" sub="Log in to your BizStarter account and continue building with confidence." asideTitle="Good to have you back." asideText="Your business tools and workspace are ready when you are." asideLink="/register" asideLabel="Create a free account"><form onSubmit={handleSubmit(s.run)} className="space-y-4" noValidate>
    <TextField id="email" label="Email" type="email" autoComplete="email" error={errors.email?.message} {...register('email')}/>
    <TextField id="password" label="Password" type="password" autoComplete="current-password" error={errors.password?.message} {...register('password')}/>
    <Alert>{s.error}</Alert><button className="btn-primary w-full" disabled={isSubmitting}>{isSubmitting ? 'Logging in…' : 'Log in'}</button>
    <p className="text-center text-sm"><Link to="/forgot-password" className="text-navy underline">Forgot password?</Link> · <Link to="/register" className="text-navy underline">Create account</Link></p></form></Shell>
}
export function Register() {
  const { register: signup } = useAuth(), nav = useNavigate()
  const schema = z.object({ name: z.string().trim().min(2, 'Enter your name'), email, password, confirm: z.string() }).refine(v => v.password === v.confirm, { path: ['confirm'], message: 'Passwords do not match' })
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm({ resolver: zodResolver(schema) })
  const s = useSubmit(async ({ confirm, ...v }) => { await signup(v); nav('/onboarding', { replace: true }) })
  return <Shell title="Create your account" sub="Free to start. Set up your business in two minutes." asideTitle="Start with a strong foundation." asideText="Create your free account to unlock more ways to organize and grow your business." asideLink="/login" asideLabel="Log in to your account"><form onSubmit={handleSubmit(s.run)} className="space-y-4" noValidate>
    <TextField id="name" label="Full name" autoComplete="name" error={errors.name?.message} {...register('name')}/>
    <TextField id="email" label="Email" type="email" autoComplete="email" error={errors.email?.message} {...register('email')}/>
    <TextField id="password" label="Password" type="password" autoComplete="new-password" hint="8+ characters with a letter and a number" error={errors.password?.message} {...register('password')}/>
    <TextField id="confirm" label="Confirm password" type="password" autoComplete="new-password" error={errors.confirm?.message} {...register('confirm')}/>
    <Alert>{s.error}</Alert><button className="btn-primary w-full" disabled={isSubmitting}>{isSubmitting ? 'Creating…' : 'Create account'}</button>
    <p className="text-center text-sm">Already registered? <Link to="/login" className="text-navy underline">Log in</Link></p></form></Shell>
}
export function ForgotPassword() {
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm({ resolver: zodResolver(z.object({ email })) })
  const s = useSubmit(async (v, setOk) => { const r = await api.post('/auth/forgot-password', v); setOk(r.data.data.message) })
  return <Shell title="Forgot password" sub="We will email you a reset link if the address is registered."><form onSubmit={handleSubmit(s.run)} className="space-y-4" noValidate>
    <TextField id="email" label="Email" type="email" error={errors.email?.message} {...register('email')}/>
    <Alert>{s.error}</Alert><Alert kind="ok">{s.ok}</Alert><button className="btn-primary w-full" disabled={isSubmitting}>Send reset link</button>
    <p className="text-center text-sm"><Link to="/login" className="text-navy underline">Back to log in</Link></p></form></Shell>
}
export function ResetPassword() {
  const [q] = useSearchParams(), token = q.get('token') || '', nav = useNavigate()
  const schema = z.object({ password, confirm: z.string() }).refine(v => v.password === v.confirm, { path: ['confirm'], message: 'Passwords do not match' })
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm({ resolver: zodResolver(schema) })
  const s = useSubmit(async (v, setOk) => { await api.post('/auth/reset-password', { token, password: v.password }); setOk('Password updated. Redirecting to log in…'); setTimeout(() => nav('/login'), 1500) })
  if (!token) return <Shell title="Reset password" sub="This link is missing its token."><Alert>Please use the link from your email, or request a new one.</Alert><Link to="/forgot-password" className="btn-primary mt-4 w-full">Request a new link</Link></Shell>
  return <Shell title="Choose a new password" sub="Pick something you have not used before."><form onSubmit={handleSubmit(s.run)} className="space-y-4" noValidate>
    <TextField id="password" label="New password" type="password" autoComplete="new-password" error={errors.password?.message} {...register('password')}/>
    <TextField id="confirm" label="Confirm password" type="password" autoComplete="new-password" error={errors.confirm?.message} {...register('confirm')}/>
    <Alert>{s.error}</Alert><Alert kind="ok">{s.ok}</Alert><button className="btn-primary w-full" disabled={isSubmitting}>Update password</button></form></Shell>
}
