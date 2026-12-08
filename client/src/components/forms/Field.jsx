import { forwardRef } from 'react'
export function Field({ label, id, error, hint, children }) {
  return <div><label className="label" htmlFor={id}>{label}</label>{children}
    {hint && !error && <p className="mt-1 text-xs text-slate-500">{hint}</p>}
    {error && <p id={`${id}-err`} role="alert" className="mt-1 text-xs text-red-600">{error}</p>}</div>
}
export const TextField = forwardRef(function TextField({ label, id, error, hint, ...p }, ref) {
  return <Field label={label} id={id} error={error} hint={hint}><input id={id} ref={ref} className="input" aria-invalid={!!error} aria-describedby={error ? `${id}-err` : undefined} {...p}/></Field>
})
export const SelectField = forwardRef(function SelectField({ label, id, error, options, ...p }, ref) {
  return <Field label={label} id={id} error={error}><select id={id} ref={ref} className="input" {...p}>{options.map(([v, t]) => <option key={v} value={v}>{t}</option>)}</select></Field>
})
export const Alert = ({ kind = 'error', children }) => children ? <p role={kind === 'error' ? 'alert' : 'status'} className={`rounded-xl p-3 text-sm ${kind === 'error' ? 'bg-red-50 text-red-700' : 'bg-green-50 text-green-700'}`}>{children}</p> : null
