const n = v => { const x = Number(v); return Number.isFinite(x) && x > 0 ? x : 0 }
const r2 = v => Math.round((v + Number.EPSILON) * 100) / 100

// Discount is applied before tax. Discount is clamped so the total can never go negative.
export function computeDocument({ items = [], discountType = 'percent', discountValue = 0, taxRate = 0 }) {
  const lines = items.map(i => ({ ...i, total: r2(n(i.qty) * n(i.price)) }))
  const subtotal = r2(lines.reduce((s, l) => s + l.total, 0))
  const rawDiscount = discountType === 'percent' ? subtotal * Math.min(n(discountValue), 100) / 100 : n(discountValue)
  const discount = r2(Math.min(rawDiscount, subtotal))
  const taxable = r2(subtotal - discount)
  const tax = r2(taxable * n(taxRate) / 100)
  return { lines, subtotal, discount, taxable, tax, total: r2(taxable + tax) }
}
// PDF fonts lack the Naira glyph, so PDFs use ISO codes (e.g. "NGN 1,000.00").
export const pdfMoney = (v, currency) =>
  new Intl.NumberFormat('en-US', { style: 'currency', currency, currencyDisplay: 'code' }).format(v).replace(/\u00a0/g, ' ')
