import { useState } from 'react'
import { TextField, SelectField } from '../../components/forms/Field.jsx'
import { api, apiError } from '../../services/api.js'
import { BUSINESS_TYPES, COUNTRIES, CURRENCIES } from './schema.js'
export const Basics = ({ register, errors }) => <div className="space-y-4">
  <TextField id="name" label="Business name *" error={errors.name?.message} {...register('name')}/>
  <SelectField id="type" label="Business type" options={[['', 'Select…'], ...BUSINESS_TYPES.map(t => [t, t])]} {...register('type')}/>
  <div><label className="label" htmlFor="description">Description</label><textarea id="description" rows={3} className="input" {...register('description')}/>{errors.description && <p role="alert" className="mt-1 text-xs text-red-600">{errors.description.message}</p>}</div></div>
export const Contact = ({ register, errors, setValue, autoCurrency }) => <div className="space-y-4">
  <TextField id="bemail" label="Business email" type="email" error={errors.email?.message} {...register('email')}/>
  <TextField id="phone" label="Phone number" type="tel" error={errors.phone?.message} {...register('phone')}/>
  <TextField id="address" label="Business address" error={errors.address?.message} {...register('address')}/>
  <div className="grid gap-4 sm:grid-cols-2">
    <SelectField id="country" label="Country" options={COUNTRIES} {...register('country', { onChange: e => autoCurrency && setValue('currency', e.target.value === 'US' ? 'USD' : 'NGN') })}/>
    <SelectField id="currency" label="Default currency" options={CURRENCIES} {...register('currency')}/></div>
  <p className="text-xs text-slate-500">Amounts are never converted between currencies. Existing records keep the currency they were created in.</p></div>
export const Tax = ({ register, errors, setValue, logoUrl, onUploadingChange }) => {
  const [uploading, setUploading] = useState(false), [uploadError, setUploadError] = useState('')
  const uploadLogo = async e => {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (!file) return
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) return setUploadError('Choose a PNG, JPEG, or WebP image.')
    if (file.size > 5 * 1024 * 1024) return setUploadError('Logo images must be 5 MB or smaller.')
    setUploadError(''); setUploading(true); onUploadingChange?.(true)
    try {
      const form = new FormData()
      form.append('logo', file)
      const response = await api.post('/businesses/logo', form)
      setValue('logoUrl', response.data.data.logoUrl, { shouldDirty: true, shouldValidate: true })
    } catch (error) { setUploadError(apiError(error)) }
    finally { setUploading(false); onUploadingChange?.(false) }
  }
  return <div className="space-y-4">
  <div>
    <label className="label" htmlFor="logoUpload">Business logo (optional)</label>
    <input id="logoUpload" type="file" accept="image/png,image/jpeg,image/webp" onChange={uploadLogo} disabled={uploading} className="input"/>
    <input type="hidden" {...register('logoUrl')}/>
    <p className="mt-1 text-xs text-slate-500">PNG, JPEG, or WebP; maximum 5 MB. Stored securely with Cloudinary.</p>
    {uploading && <p role="status" className="mt-2 text-sm text-slate-500">Uploading logo…</p>}
    {uploadError && <p role="alert" className="mt-2 text-sm text-red-600">{uploadError}</p>}
    {errors.logoUrl && <p role="alert" className="mt-2 text-sm text-red-600">{errors.logoUrl.message}</p>}
    {logoUrl && <img src={logoUrl} alt="Business logo preview" className="mt-3 h-20 w-20 rounded-lg border border-slate-200 bg-white object-contain p-2"/>}
  </div>
  <div className="grid gap-4 sm:grid-cols-2"><TextField id="taxName" label="Tax name (optional)" placeholder="e.g. VAT" error={errors.taxName?.message} {...register('taxName')}/>
    <TextField id="taxRate" label="Tax rate % (optional)" type="number" step="any" error={errors.taxRate?.message} {...register('taxRate')}/></div>
  <label className="flex items-center gap-2 text-sm"><input type="checkbox" {...register('taxInclusive')}/>Prices already include tax</label>
  <p className="text-xs text-slate-500">You choose the rate. This is a calculation setting, not tax advice.</p></div>
}
