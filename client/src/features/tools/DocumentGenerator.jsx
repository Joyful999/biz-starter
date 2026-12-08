import { useMemo, useState } from 'react'
import { ArrowUpRight, BadgeCheck, Download, FileText, Plus, RotateCcw, Sparkles, Trash2 } from 'lucide-react'
import { Link } from 'react-router-dom'
import { computeDocument, pdfMoney } from '../../utils/documents.js'
import { CURRENCIES, formatMoney } from '../../utils/calculators.js'
import { track } from '../../utils/analytics.js'
import { buildPdf } from '../../utils/pdf.js'

const today = () => new Date().toLocaleDateString('en-CA')
export const META = {
  invoice: { type: 'invoice', title: 'Invoice', toLabel: 'Bill to', prefix: 'INV-', notesLabel: 'Notes & payment instructions', extraFields: [{ key: 'dueDate', label: 'Due date', type: 'date', pdf: 1 }] },
  quotation: { type: 'quotation', title: 'Quotation', toLabel: 'Prepared for', prefix: 'QUO-', notesLabel: 'Terms & conditions', extraFields: [{ key: 'validUntil', label: 'Valid until', type: 'date', pdf: 1 }] },
  receipt: { type: 'receipt', title: 'Receipt', toLabel: 'Received from', prefix: 'REC-', notesLabel: 'Notes', extraFields: [] },
}
const blankItem = () => ({ id: crypto.randomUUID(), description: '', qty: 1, price: '' })
const FIELD_LABELS = { businessName: 'Business name', businessPhone: 'Business phone', businessEmail: 'Business email', customerName: 'Customer name', customerPhone: 'Customer phone', customerEmail: 'Customer email', number: 'Document number', issueDate: 'Issue date', dueDate: 'Due date', validUntil: 'Valid until', taxName: 'Tax name', taxRate: 'Tax rate', discountValue: 'Discount value', amountPaid: 'Amount paid', paymentMethod: 'Payment method', reference: 'Transaction reference' }
const initial = m => ({ businessName: '', businessAddress: '', businessPhone: '', businessEmail: '', logo: '', customerName: '', customerAddress: '', customerPhone: '', customerEmail: '', number: `${m.prefix}001`, issueDate: today(),
  currency: 'NGN', items: [blankItem()], discountType: 'percent', discountValue: '', taxName: 'Tax', taxRate: '', notes: '', dueDate: '', validUntil: '', paymentMethod: 'Cash', reference: '', amountPaid: '' })

function FieldGroup({ label, htmlFor, children }) {
  return <div><label className="label" htmlFor={htmlFor}>{label}</label>{children}</div>
}

function DocumentInput({ field, value, onChange, ...props }) {
  return <input className="input" aria-label={FIELD_LABELS[field] || field} value={value} onChange={onChange} {...props}/>
}

export default function DocumentGenerator({ kind }) {
  const meta = META[kind]
  const [d, setD] = useState(() => initial(meta))
  const [err, setErr] = useState('')
  const set = (k, v) => setD(p => ({ ...p, [k]: v }))
  const setItem = (id, k, v) => setD(p => ({ ...p, items: p.items.map(i => i.id === id ? { ...i, [k]: v } : i) }))
  const t = useMemo(() => computeDocument(d), [d])
  const M = v => formatMoney(v, d.currency)

  const onLogo = e => {
    const f = e.target.files?.[0]; if (!f) return
    if (!/^image\/(png|jpe?g)$/.test(f.type) || f.size > 1_000_000) return setErr('Logo must be a PNG or JPG under 1 MB.')
    const r = new FileReader(); r.onload = () => { setErr(''); set('logo', r.result) }; r.readAsDataURL(f)
  }
  const download = () => {
    if (!d.businessName.trim() || !d.customerName.trim()) return setErr('Please enter the business name and customer name.')
    if (!d.items.some(i => i.description.trim() && Number(i.price) > 0)) return setErr('Add at least one item with a description and price.')
    setErr(''); buildPdf({ meta, d, t }).save(`${meta.title}-${d.number || 'document'}.pdf`); track(`${kind}-generator`, 'download')
  }
  return (
    <section className="mx-auto max-w-7xl px-4 py-10 md:px-6 md:py-12">
      <div className="relative isolate overflow-hidden rounded-[1.75rem] bg-gradient-to-br from-navy to-[#1b4260] px-6 py-7 text-white md:px-9 md:py-9">
        <div aria-hidden="true" className="motion-pulse absolute -right-12 -top-20 -z-10 h-64 w-64 rounded-full bg-gold/15 blur-3xl"/>
        <div className="motion-rise relative flex flex-wrap items-center justify-between gap-5">
          <div><p className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[.18em] text-gold"><Sparkles size={14}/> Free document builder</p><h1 className="mt-3 text-3xl text-white md:text-4xl">{meta.title} Generator</h1><p className="mt-2 max-w-2xl leading-7 text-slate-300">Fill in the details, watch your document take shape, then download a polished PDF. Everything stays in your browser.</p></div>
          <span className="motion-drift hidden rounded-2xl border border-white/10 bg-white/10 p-4 text-gold sm:block"><FileText size={30}/></span>
        </div>
      </div>
      <div className="mt-8 grid gap-6 lg:grid-cols-2">
        <div className="card motion-rise motion-delay-1 space-y-5 border-slate-200/80 shadow-card md:p-7">
          <div className="flex items-center justify-between gap-4"><div><p className="text-xs font-bold uppercase tracking-widest text-gold-dark">Document details</p><h2 className="mt-1 text-lg">Make it yours</h2></div><BadgeCheck size={20} className="text-emerald-600"/></div>
          <div className="grid gap-4 sm:grid-cols-2">
            <FieldGroup label="Business name *" htmlFor="businessName"><DocumentInput field="businessName" id="businessName" value={d.businessName} onChange={e => set('businessName', e.target.value)}/></FieldGroup>
            <FieldGroup label="Logo (optional)" htmlFor="businessLogo"><input id="businessLogo" aria-label="Business logo" type="file" accept="image/png,image/jpeg" onChange={onLogo} className="input"/></FieldGroup>
            <FieldGroup label="Business address (optional)" htmlFor="businessAddress"><textarea id="businessAddress" aria-label="Business address" className="input" rows={2} placeholder="Street address, city, country" value={d.businessAddress} onChange={e => set('businessAddress', e.target.value)}/></FieldGroup>
            <FieldGroup label="Business phone (optional)" htmlFor="businessPhone"><DocumentInput field="businessPhone" id="businessPhone" type="tel" autoComplete="tel" placeholder="+234 800 000 0000" value={d.businessPhone} onChange={e => set('businessPhone', e.target.value)}/></FieldGroup>
            <FieldGroup label="Business email (optional)" htmlFor="businessEmail"><DocumentInput field="businessEmail" id="businessEmail" type="email" autoComplete="email" placeholder="you@business.com" value={d.businessEmail} onChange={e => set('businessEmail', e.target.value)}/></FieldGroup>
            <FieldGroup label="Customer name *" htmlFor="customerName"><DocumentInput field="customerName" id="customerName" value={d.customerName} onChange={e => set('customerName', e.target.value)}/></FieldGroup>
            <FieldGroup label="Customer address (optional)" htmlFor="customerAddress"><textarea id="customerAddress" aria-label="Customer address" className="input" rows={2} placeholder="Street address, city, country" value={d.customerAddress} onChange={e => set('customerAddress', e.target.value)}/></FieldGroup>
            <FieldGroup label="Customer phone (optional)" htmlFor="customerPhone"><DocumentInput field="customerPhone" id="customerPhone" type="tel" autoComplete="tel" placeholder="+234 800 000 0000" value={d.customerPhone} onChange={e => set('customerPhone', e.target.value)}/></FieldGroup>
            <FieldGroup label="Customer email (optional)" htmlFor="customerEmail"><DocumentInput field="customerEmail" id="customerEmail" type="email" autoComplete="email" placeholder="customer@example.com" value={d.customerEmail} onChange={e => set('customerEmail', e.target.value)}/></FieldGroup>
            <FieldGroup label={`${meta.title} number`} htmlFor="documentNumber"><DocumentInput field="number" id="documentNumber" value={d.number} onChange={e => set('number', e.target.value)}/></FieldGroup>
            <FieldGroup label="Date" htmlFor="issueDate"><DocumentInput field="issueDate" id="issueDate" type="date" value={d.issueDate} onChange={e => set('issueDate', e.target.value)}/></FieldGroup>
            {meta.extraFields.map(f => <FieldGroup key={f.key} label={f.label} htmlFor={f.key}><DocumentInput field={f.key} id={f.key} type={f.type} value={d[f.key]} onChange={e => set(f.key, e.target.value)}/></FieldGroup>)}
            <FieldGroup label="Currency" htmlFor="documentCurrency"><select id="documentCurrency" className="input" value={d.currency} onChange={e => set('currency', e.target.value)}>{CURRENCIES.map(c => <option key={c}>{c}</option>)}</select></FieldGroup>
          </div>
          <div>
            <h2 className="mb-2 text-base">Items</h2>
            <div className="space-y-2">{d.items.map(i => <div key={i.id} className="result-enter grid grid-cols-12 gap-2">
              <input aria-label="Description" placeholder="Description" className="input col-span-12 sm:col-span-6" value={i.description} onChange={e => setItem(i.id, 'description', e.target.value)}/>
              <input aria-label="Quantity" type="number" min="0" step="any" className="input col-span-4 sm:col-span-2" value={i.qty} onChange={e => setItem(i.id, 'qty', e.target.value)}/>
              <input aria-label="Unit price" placeholder="Price" type="number" min="0" step="any" className="input col-span-6 sm:col-span-3" value={i.price} onChange={e => setItem(i.id, 'price', e.target.value)}/>
              <button type="button" aria-label="Remove item" disabled={d.items.length === 1} className="col-span-2 sm:col-span-1 text-slate-400 hover:text-red-600 disabled:opacity-30" onClick={() => setD(p => ({ ...p, items: p.items.filter(x => x.id !== i.id) }))}><Trash2 size={18}/></button></div>)}</div>
            <button type="button" className="btn-outline mt-3" onClick={() => setD(p => ({ ...p, items: [...p.items, blankItem()] }))}><Plus size={16}/>Add item</button>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <FieldGroup label="Discount" htmlFor="discountValue"><div className="flex gap-2"><select aria-label="Discount type" className="input w-28" value={d.discountType} onChange={e => set('discountType', e.target.value)}><option value="percent">%</option><option value="fixed">Fixed</option></select><DocumentInput field="discountValue" id="discountValue" type="number" min="0" step="any" value={d.discountValue} onChange={e => set('discountValue', e.target.value)}/></div></FieldGroup>
            <FieldGroup label="Tax name & rate (%) — you choose the rate" htmlFor="taxName"><div className="flex gap-2"><DocumentInput field="taxName" id="taxName" placeholder="VAT" value={d.taxName} onChange={e => set('taxName', e.target.value)}/><DocumentInput field="taxRate" id="taxRate" type="number" min="0" step="any" placeholder="0" value={d.taxRate} onChange={e => set('taxRate', e.target.value)}/></div></FieldGroup>
            {kind === 'receipt' && <>
              <FieldGroup label="Payment method" htmlFor="paymentMethod"><select id="paymentMethod" className="input" value={d.paymentMethod} onChange={e => set('paymentMethod', e.target.value)}>{['Cash', 'Bank transfer', 'Card', 'Other'].map(m => <option key={m}>{m}</option>)}</select></FieldGroup>
              <FieldGroup label="Transaction reference" htmlFor="transactionReference"><DocumentInput field="reference" id="transactionReference" value={d.reference} onChange={e => set('reference', e.target.value)}/></FieldGroup>
              <FieldGroup label="Amount paid" htmlFor="amountPaid"><DocumentInput field="amountPaid" id="amountPaid" type="number" min="0" step="any" value={d.amountPaid} onChange={e => set('amountPaid', e.target.value)}/></FieldGroup></>}
          </div>
          <FieldGroup label={meta.notesLabel} htmlFor="documentNotes"><textarea id="documentNotes" aria-label={meta.notesLabel} className="input" rows={3} value={d.notes} onChange={e => set('notes', e.target.value)}/></FieldGroup>
          {err && <p role="alert" className="rounded-xl bg-red-50 p-3 text-sm text-red-700">{err}</p>}
          <div className="flex flex-wrap gap-3"><button className="btn-gold" onClick={download}><Download size={16}/>Download PDF</button>
            <button className="btn-outline" onClick={() => { setD(initial(meta)); setErr('') }}><RotateCcw size={16}/>Reset</button></div>
        </div>

        <div className="motion-rise motion-delay-2 lg:sticky lg:top-24 lg:self-start">
          <div className="mb-2 flex items-center justify-between"><p className="text-sm font-bold text-navy">Live preview</p><span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-700"><span className="h-1.5 w-1.5 animate-pulse rounded-full bg-emerald-500"/> Updates as you type</span></div>
          <div className="card min-h-[32rem] border-slate-200/80 bg-gradient-to-b from-white to-slate-50/60 text-sm shadow-card" aria-label="Document preview" aria-live="polite">
            <div className="flex items-start justify-between rounded-xl border-b border-slate-100 pb-4">{d.logo ? <img src={d.logo} alt="Business logo" className="h-14 w-14 rounded-lg object-contain"/> : <span className="grid h-14 w-14 place-items-center rounded-xl bg-gold/10 text-gold-dark"><FileText size={22}/></span>}
              <div className="text-right"><p className="text-xl font-bold uppercase tracking-wide text-navy">{meta.title}</p><p className="mt-1 text-xs font-medium text-slate-500">No. {d.number || '-'}</p></div></div>
            <div className="mt-6 grid grid-cols-2 gap-4"><div><p className="font-bold text-navy">{d.businessName || 'Your Business'}</p><div className="mt-1 space-y-0.5 whitespace-pre-line text-xs leading-5 text-slate-500">{[[d.businessAddress, ''], [d.businessPhone, 'Phone: '], [d.businessEmail, 'Email: ']].filter(([value]) => value).map(([value, prefix]) => <p key={`${prefix}${value}`}>{prefix}{value}</p>)}</div></div>
              <div><p className="text-xs font-bold uppercase text-navy">{meta.toLabel}</p><p>{d.customerName}</p><div className="mt-1 space-y-0.5 whitespace-pre-line text-xs leading-5 text-slate-500">{[[d.customerAddress, ''], [d.customerPhone, 'Phone: '], [d.customerEmail, 'Email: ']].filter(([value]) => value).map(([value, prefix]) => <p key={`${prefix}${value}`}>{prefix}{value}</p>)}</div></div></div>
            <p className="mt-4 text-slate-500">Date: {d.issueDate}{meta.extraFields.map(f => d[f.key] ? ` · ${f.label}: ${d[f.key]}` : '')}</p>
            <div className="mt-4 overflow-x-auto"><table className="w-full text-left"><thead><tr className="bg-navy text-white"><th className="p-2">Description</th><th className="p-2 text-right">Qty</th><th className="p-2 text-right">Price</th><th className="p-2 text-right">Total</th></tr></thead>
              <tbody>{t.lines.map(l => <tr key={l.id} className="border-b border-slate-100"><td className="p-2">{l.description || '—'}</td><td className="p-2 text-right">{l.qty}</td><td className="p-2 text-right">{M(Number(l.price) || 0)}</td><td className="p-2 text-right">{M(l.total)}</td></tr>)}</tbody></table></div>
            <dl className="ml-auto mt-4 w-64 space-y-1"><div className="flex justify-between"><dt>Subtotal</dt><dd>{M(t.subtotal)}</dd></div>
              {t.discount > 0 && <div className="flex justify-between"><dt>Discount</dt><dd>- {M(t.discount)}</dd></div>}
              {Number(d.taxRate) > 0 && <div className="flex justify-between"><dt>{d.taxName || 'Tax'} ({d.taxRate}%)</dt><dd>{M(t.tax)}</dd></div>}
              <div className="flex justify-between border-t border-gold pt-2 text-base font-bold text-navy"><dt>Total</dt><dd>{M(t.total)}</dd></div>
              {kind === 'receipt' && <><div className="flex justify-between"><dt>Amount paid</dt><dd>{M(Number(d.amountPaid) || 0)}</dd></div><div className="flex justify-between"><dt>Balance</dt><dd>{M(Math.max(0, t.total - (Number(d.amountPaid) || 0)))}</dd></div></>}</dl>
            {d.notes && <div className="mt-4"><p className="font-bold text-navy">{meta.notesLabel}</p><p className="whitespace-pre-line text-slate-500">{d.notes}</p></div>}
          </div>
          <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-gold/20 bg-[#fffaf0] px-4 py-3"><p className="inline-flex items-center gap-2 text-xs text-slate-600"><BadgeCheck size={15} className="text-emerald-600"/> Private by design · your details stay on this device</p><Link to="/register" className="inline-flex items-center gap-1 text-xs font-bold text-navy hover:text-gold-dark">Sign up for more <ArrowUpRight size={14}/></Link></div>
        </div>
      </div>
    </section>
  )
}
