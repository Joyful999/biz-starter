import test from 'node:test'; import assert from 'node:assert/strict'
import { computeDocument as c, pdfMoney } from './documents.js'
import { buildPdf } from './pdf.js'
const items = [{ qty: 2, price: 1000 }, { qty: 1, price: 500 }]
test('totals with % discount and tax', () => { const r = c({ items, discountType: 'percent', discountValue: 10, taxRate: 10 }); assert.deepEqual([r.subtotal, r.discount, r.tax, r.total], [2500, 250, 225, 2475]) })
test('fixed discount clamped', () => assert.equal(c({ items, discountType: 'fixed', discountValue: 99999 }).total, 0))
test('negative / junk inputs ignored', () => assert.equal(c({ items: [{ qty: -2, price: 'x' }] }).total, 0))
test('pdf money uses code', () => assert.equal(pdfMoney(1234.5, 'NGN'), 'NGN 1,234.50'))
test('branded document PDF paginates long item lists', () => {
  const d = { currency: 'NGN', number: 'INV-001', businessName: 'Bright Business', businessContact: 'Lagos, Nigeria', customerName: 'Customer One', customerContact: 'customer@example.com', issueDate: '2026-11-10', items: [], taxRate: 0, notes: 'Thank you for your business.' }
  const lines = Array.from({ length: 60 }, (_, i) => ({ description: `Service item ${i + 1}`, qty: 1, price: 100, total: 100 }))
  const output = buildPdf({ meta: { title: 'Invoice', toLabel: 'Bill to', extraFields: [] }, d, t: { lines, subtotal: 6000, discount: 0, tax: 0, total: 6000 } }).output()
  assert.ok(output.startsWith('%PDF-'))
  assert.ok(output.includes('Bright Business'))
  assert.ok(output.includes('BizStarter'))
  assert.ok((output.match(/\/Type \/Page\b/g) || []).length > 1)
})
test('document PDF includes separate business and customer contact fields', () => {
  const d = { currency: 'USD', businessName: 'Biz Starter', businessAddress: '10 Main Street', businessPhone: '+1 555 0100', businessEmail: 'owner@example.com', customerName: 'Customer One', customerAddress: '22 Oak Avenue', customerPhone: '+1 555 0200', customerEmail: 'customer@example.com', number: 'INV-002', issueDate: '2026-11-10', items: [], taxRate: 0 }
  const output = buildPdf({ meta: { title: 'Invoice', toLabel: 'Bill to', extraFields: [] }, d, t: { lines: [], subtotal: 0, discount: 0, tax: 0, total: 0 } }).output()
  for (const value of ['Address: 10 Main Street', 'Phone: +1 555 0100', 'Email: owner@example.com', 'Address: 22 Oak Avenue', 'Phone: +1 555 0200', 'Email: customer@example.com']) assert.ok(output.includes(value), value)
})
