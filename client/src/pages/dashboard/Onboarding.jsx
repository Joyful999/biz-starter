import { useState } from 'react'
import { Navigate, useNavigate } from 'react-router-dom'
import { useForm } from 'react-hook-form'; import { zodResolver } from '@hookform/resolvers/zod'
import { useAuth } from '../../context/AuthContext.jsx'
import { api, apiError } from '../../services/api.js'
import { Alert } from '../../components/forms/Field.jsx'
import { businessSchema, STEP_FIELDS, cleanPayload } from '../../features/business/schema.js'
import { Basics, Contact, Tax } from '../../features/business/Sections.jsx'
const TITLES = ['About your business', 'Contact & currency', 'Tax & logo']

export default function Onboarding() {
  const { business, refreshProfile, user } = useAuth(), nav = useNavigate()
  const [step, setStep] = useState(0), [error, setError] = useState(''), [uploadingLogo, setUploadingLogo] = useState(false)
  const f = useForm({ resolver: zodResolver(businessSchema), defaultValues: { country: 'NG', currency: 'NGN', taxInclusive: false } })
  if (business) return <Navigate to="/app" replace/>
  const next = async () => { if (await f.trigger(STEP_FIELDS[step])) setStep(step + 1) }
  const submit = async v => { setError(''); try { await api.post('/businesses', cleanPayload(v)); await refreshProfile(); nav('/app', { replace: true }) } catch (e) { setError(apiError(e)) } }
  const P = { register: f.register, errors: f.formState.errors, setValue: f.setValue, autoCurrency: true, logoUrl: f.watch('logoUrl'), onUploadingChange: setUploadingLogo }
  return <section className="mx-auto max-w-xl px-4 py-12">
    <p className="text-sm text-slate-500">Welcome{user ? `, ${user.name.split(' ')[0]}` : ''}. Step {step + 1} of 3</p>
    <div className="mt-2 h-1.5 rounded bg-slate-200" aria-hidden="true"><div className="h-full rounded bg-gold transition-all" style={{ width: `${((step + 1) / 3) * 100}%` }}/></div>
    <form onSubmit={f.handleSubmit(submit)} className="card mt-6" noValidate>
      <h1 className="mb-5 text-2xl">{TITLES[step]}</h1>
      {step === 0 && <Basics {...P}/>}{step === 1 && <Contact {...P}/>}{step === 2 && <Tax {...P}/>}
      <div className="mt-4"><Alert>{error}</Alert></div>
      <div className="mt-6 flex justify-between">
        {step > 0 ? <button type="button" className="btn-outline" onClick={() => setStep(step - 1)}>Back</button> : <span/>}
        {step < 2 ? <button type="button" className="btn-primary" onClick={next}>Continue</button> : <button className="btn-gold" disabled={f.formState.isSubmitting || uploadingLogo}>{f.formState.isSubmitting ? 'Creating…' : 'Finish setup'}</button>}</div>
    </form></section>
}
