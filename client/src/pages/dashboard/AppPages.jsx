import { useState } from 'react'
import { useForm } from 'react-hook-form'; import { zodResolver } from '@hookform/resolvers/zod'
import { useAuth } from '../../context/AuthContext.jsx'
import { api, apiError } from '../../services/api.js'
import { Alert } from '../../components/forms/Field.jsx'
import { businessSchema, cleanPayload, toFormValues } from '../../features/business/schema.js'
import { Basics, Contact, Tax } from '../../features/business/Sections.jsx'

export const ModulePage = ({ title }) => <div><h1 className="text-2xl md:text-3xl">{title}</h1><div className="card mt-6 text-sm text-slate-600">{title} is coming soon.</div></div>

export function Settings() {
  const { business, user, refreshProfile } = useAuth(), [msg, setMsg] = useState(''), [error, setError] = useState(''), [uploadingLogo, setUploadingLogo] = useState(false)
  const f = useForm({ resolver: zodResolver(businessSchema), defaultValues: toFormValues(business) })
  const save = async v => { setMsg(''); setError(''); try { await api.patch('/businesses/current', cleanPayload(v)); await refreshProfile(); setMsg('Settings saved.') } catch (e) { setError(apiError(e)) } }
  const P = { register: f.register, errors: f.formState.errors, setValue: f.setValue, autoCurrency: false, logoUrl: f.watch('logoUrl'), onUploadingChange: setUploadingLogo }
  return <div><h1 className="text-2xl md:text-3xl">Settings</h1>
    <div className="card mt-6 text-sm"><h2 className="text-lg">Account</h2><p className="mt-2">{user.name} · {user.email}</p></div>
    <form onSubmit={f.handleSubmit(save)} className="mt-6 space-y-6" noValidate>
      <div className="card"><h2 className="mb-4 text-lg">Business profile</h2><Basics {...P}/></div>
      <div className="card"><h2 className="mb-4 text-lg">Contact & currency</h2><Contact {...P}/></div>
      <div className="card"><h2 className="mb-4 text-lg">Tax & logo</h2><Tax {...P}/></div>
      <Alert>{error}</Alert><Alert kind="ok">{msg}</Alert>
      <button className="btn-gold" disabled={f.formState.isSubmitting || uploadingLogo}>{f.formState.isSubmitting ? 'Saving…' : 'Save changes'}</button>
      <p className="text-xs text-slate-500">Note: a field you have filled in cannot yet be cleared back to empty.</p></form></div>
}
