const n = v => { const x = Number(v); return Number.isFinite(x) ? x : 0 }
const r2 = v => Math.round((v + Number.EPSILON) * 100) / 100
export const formatMoney = (v, currency = 'NGN') =>
  new Intl.NumberFormat(currency === 'NGN' ? 'en-NG' : 'en-US', { style: 'currency', currency }).format(n(v))
export const CURRENCIES = ['NGN', 'USD']

export function profit({ cost, price, qty, expenses = 0 }) {
  const revenue = n(price) * n(qty), totalCost = n(cost) * n(qty)
  const gross = revenue - totalCost, net = gross - n(expenses)
  return { revenue: r2(revenue), totalCost: r2(totalCost), gross: r2(gross), net: r2(net), margin: revenue > 0 ? r2((net / revenue) * 100) : 0 }
}
export function markup({ cost, percent }) {
  const amount = n(cost) * n(percent) / 100
  return { markupAmount: r2(amount), sellingPrice: r2(n(cost) + amount), profitPerUnit: r2(amount) }
}
export function markupFromPrice({ cost, price }) {
  if (n(cost) <= 0) return { error: 'Cost price must be greater than zero.' }
  const amount = n(price) - n(cost)
  return { markupAmount: r2(amount), markupPercent: r2((amount / n(cost)) * 100), profitPerUnit: r2(amount) }
}
export function vat({ amount, rate, inclusive }) {
  const a = n(amount), f = n(rate) / 100
  if (inclusive) { const base = a / (1 + f); return { before: r2(base), tax: r2(a - base), final: r2(a) } }
  return { before: r2(a), tax: r2(a * f), final: r2(a + a * f) }
}
export function discount({ price, percent }) {
  const p = n(price), d = p * n(percent) / 100
  return { discountAmount: r2(d), finalPrice: r2(p - d), savings: r2(d) }
}
export function breakEven({ fixed, price, variable }) {
  const cm = n(price) - n(variable)
  if (cm <= 0) return { error: 'Selling price must be higher than variable cost per unit.' }
  const qty = Math.ceil(n(fixed) / cm)
  return { contributionMargin: r2(cm), breakEvenQty: qty, breakEvenRevenue: r2(qty * n(price)) }
}
