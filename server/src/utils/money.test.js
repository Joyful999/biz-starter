import test from 'node:test'; import assert from 'node:assert/strict'
import { calcSale, toCents } from './money.js'
import { resolveRange, dayKeys } from './dateRange.js'
test('float-safe cents', () => assert.equal(toCents(0.1 + 0.2), 30))
test('sale totals', () => { const r = calcSale({ lines: [{ description: 'a', quantity: 3, unitPrice: 19.99, discountAmount: 5 }, { description: 'b', quantity: 1, unitPrice: 100 }], taxRate: 7.5 })
  assert.deepEqual([r.subtotalCents, r.discountCents, r.taxCents, r.totalCents], [15997, 500, 1162, 16659]) })
test('discount cannot exceed line', () => assert.throws(() => calcSale({ lines: [{ description: 'x', quantity: 1, unitPrice: 10, discountAmount: 11 }] }), RangeError))
test('Lagos today (UTC+1)', () => { const r = resolveRange({ range: 'today' }, 'Africa/Lagos', new Date('2026-11-09T23:30:00Z')); assert.equal(r.start.toISOString(), '2026-11-09T23:00:00.000Z'); assert.equal(r.end.toISOString(), '2026-11-10T23:00:00.000Z') })
test('week starts Monday', () => { const r = resolveRange({ range: 'week' }, 'Africa/Lagos', new Date('2026-11-12T10:00:00Z')); assert.equal(r.start.toISOString(), '2026-11-08T23:00:00.000Z') })
test('New York is EST after DST ends', () => assert.equal(resolveRange({ range: 'today' }, 'America/New_York', new Date('2026-11-09T15:00:00Z')).start.toISOString(), '2026-11-09T05:00:00.000Z'))
test('custom range inclusive of end day', () => { const r = resolveRange({ range: 'custom', from: '2026-11-01', to: '2026-11-03' }, 'Africa/Lagos'); assert.equal(dayKeys(r.start, r.end, 'Africa/Lagos').join(), '2026-11-01,2026-11-02,2026-11-03') })
test('bad custom ranges rejected', () => { assert.throws(() => resolveRange({ range: 'custom', from: '2026-11-05', to: '2026-11-01' }, 'UTC')); assert.throws(() => resolveRange({ range: 'custom', from: 'x', to: 'y' }, 'UTC')) })
import { calcDocument } from './money.js'
import { normDate } from './dateRange.js'
test('document totals, percent discount', () => { const r = calcDocument({ items: [{ quantity: 2, unitPrice: 1000 }, { quantity: 1, unitPrice: 500 }], discountType: 'percent', discountValue: 10, taxRate: 10 }); assert.deepEqual([r.subtotalCents, r.discountCents, r.taxCents, r.totalCents], [250000, 25000, 22500, 247500]) })
test('document discount too large', () => assert.throws(() => calcDocument({ items: [{ quantity: 1, unitPrice: 10 }], discountValue: 11 }), RangeError))
test('date-only is re-anchored to business midnight', () => { assert.equal(normDate(new Date('2026-11-09'), 'Africa/Lagos').toISOString(), '2026-11-08T23:00:00.000Z'); assert.equal(normDate(new Date('2026-11-09'), 'America/New_York').toISOString(), '2026-11-09T05:00:00.000Z') })
test('real timestamps are untouched', () => assert.equal(normDate(new Date('2026-11-09T10:15:00Z'), 'Africa/Lagos').toISOString(), '2026-11-09T10:15:00.000Z'))
