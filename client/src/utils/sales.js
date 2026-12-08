// Mirrors server calcSale (integer minor units) for live totals. The server remains the source of truth.
const c = v => Math.round((Number(v) || 0) * 100)
export function saleTotals(items, taxRate) {
  let gross = 0, disc = 0
  for (const i of items || []) { gross += Math.round((Number(i.quantity) || 0) * c(i.unitPrice)); disc += c(i.discountAmount) }
  const taxable = gross - disc, tax = Math.round(taxable * (Number(taxRate) || 0) / 100)
  return { subtotal: gross / 100, discount: disc / 100, tax: tax / 100, total: (taxable + tax) / 100, invalid: disc > gross }
}
export const fmtDate = (d, tz) => new Intl.DateTimeFormat('en-GB', { timeZone: tz, day: '2-digit', month: 'short', year: 'numeric' }).format(new Date(d))
export const METHOD_LABEL = { CASH: 'Cash', BANK_TRANSFER: 'Bank transfer', CARD: 'Card', OTHER: 'Other' }
export const METHODS = Object.entries(METHOD_LABEL)
export const dateInput = (d, tz) => new Intl.DateTimeFormat('en-CA', { timeZone: tz }).format(new Date(d))
// Invoice/quotation totals (integer minor units). Mirrors server calcDocument; the server is the source of truth.
export function docTotals(items, discountType, discountValue, taxRate) {
  let gross = 0; for (const i of items || []) gross += Math.round((Number(i.quantity) || 0) * Math.round((Number(i.unitPrice) || 0) * 100))
  const disc = discountType === 'percent' ? Math.round(gross * (Number(discountValue) || 0) / 100) : Math.round((Number(discountValue) || 0) * 100)
  const taxable = gross - disc, tax = Math.round(taxable * (Number(taxRate) || 0) / 100)
  return { subtotal: gross / 100, discount: disc / 100, tax: tax / 100, total: (taxable + tax) / 100, invalid: disc > gross }
}
