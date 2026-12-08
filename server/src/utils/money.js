// All arithmetic is done in integer minor units (kobo/cents) to avoid floating-point drift.
export const toCents = v => Math.round(Number(v) * 100)
export const fromCents = c => (c / 100).toFixed(2)
// total = subtotal - discount + tax (tax added on top; "prices include tax" mode is not implemented yet).
export function calcSale({ lines, taxRate = 0 }) {
  let gross = 0, disc = 0; const out = []
  for (const l of lines) {
    const g = Math.round(Number(l.quantity) * toCents(l.unitPrice)), d = toCents(l.discountAmount || 0)
    if (d > g) throw new RangeError(`Discount exceeds the amount for "${l.description}"`)
    gross += g; disc += d; out.push({ ...l, lineTotalCents: g - d })
  }
  const taxable = gross - disc, tax = Math.round(taxable * Number(taxRate) / 100)
  return { lines: out, subtotalCents: gross, discountCents: disc, taxCents: tax, totalCents: taxable + tax }
}
// Invoices/quotations: discount is one fixed amount or a percentage of the subtotal; tax is added after discount.
export function calcDocument({ items, discountType = 'fixed', discountValue = 0, taxRate = 0 }) {
  const lines = items.map(i => ({ ...i, lineTotalCents: Math.round(Number(i.quantity) * toCents(i.unitPrice)) }))
  const subtotal = lines.reduce((s, l) => s + l.lineTotalCents, 0)
  const discount = discountType === 'percent' ? Math.round(subtotal * Number(discountValue) / 100) : toCents(discountValue)
  if (discount > subtotal) throw new RangeError('Discount cannot exceed the subtotal')
  const taxable = subtotal - discount, tax = Math.round(taxable * Number(taxRate) / 100)
  return { lines, subtotalCents: subtotal, discountCents: discount, taxCents: tax, totalCents: taxable + tax }
}
