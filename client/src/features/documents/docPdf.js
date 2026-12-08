import { buildPdf } from '../../utils/pdf.js'; import { META } from '../tools/DocumentGenerator.jsx'; import { dateInput } from '../../utils/sales.js'
// Builds a PDF in the browser from a saved invoice/quotation (the server never needs to render PDFs).
export function downloadDocPdf(kind, doc, b) {
  const lines = doc.items.map(i => ({ id: i.id, description: i.description, qty: Number(i.quantity), price: Number(i.unitPrice), total: Number(i.lineTotal) }))
  const taxable = Number(doc.total) - Number(doc.taxAmount)
  const d = { businessName: b.name, businessAddress: b.address || '', businessPhone: b.phone || '', businessEmail: b.email || '', customerName: doc.customer?.name || 'Customer', customerAddress: doc.customer?.address || '', customerPhone: doc.customer?.phone || '', customerEmail: doc.customer?.email || '',
    number: doc.number, issueDate: dateInput(doc.issueDate, b.timezone), currency: doc.currency, taxName: doc.taxName || 'Tax', taxRate: taxable > 0 ? (Number(doc.taxAmount) / taxable * 100).toFixed(2) : 0,
    dueDate: doc.dueDate ? dateInput(doc.dueDate, b.timezone) : '', validUntil: doc.validUntil ? dateInput(doc.validUntil, b.timezone) : '', notes: (kind === 'invoice' ? doc.notes : doc.terms) || '', ...(kind === 'invoice' && { paidAmount: Number(doc.amountPaid) }) }
  buildPdf({ meta: META[kind], d, t: { lines, subtotal: Number(doc.subtotal), discount: Number(doc.discountAmount), tax: Number(doc.taxAmount), total: Number(doc.total) } }).save(`${META[kind].title}-${doc.number}.pdf`)
}
