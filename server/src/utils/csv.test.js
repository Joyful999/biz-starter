import test from 'node:test'; import assert from 'node:assert/strict'
import { toCsv } from './csv.js'
const rep = (rows, extra = {}) => ({ columns: [{ key: 'a', label: 'Name', type: 'text' }, { key: 'b', label: 'Amount (NGN)', type: 'money' }, { key: 'd', label: 'Date', type: 'date' }], rows, ...extra })
test('quotes, commas and newlines are escaped', () => assert.ok(toCsv(rep([{ a: 'Smith, "Bob"\nJr', b: 5 }]), 'UTC').includes('"Smith, ""Bob""\nJr",5.00')))
test('formula injection is neutralised for text', () => { const c = toCsv(rep([{ a: '=HYPERLINK("x")', b: 1 }, { a: '@SUM(A1)', b: 1 }]), 'UTC'); assert.ok(c.includes("'=HYPERLINK")); assert.ok(c.includes("'@SUM")) })
test('negative money stays numeric', () => assert.ok(toCsv(rep([{ a: 'x', b: -12.5 }]), 'UTC').includes('x,-12.50')))
test('dates use the business time zone', () => assert.ok(toCsv(rep([{ a: 'x', b: 1, d: '2026-11-08T23:00:00.000Z' }]), 'Africa/Lagos').includes('2026-11-09')))
test('summary and BOM present', () => { const c = toCsv(rep([], { summary: [{ label: 'Total', value: 10, type: 'money' }] }), 'UTC'); assert.ok(c.startsWith('\uFEFF')); assert.ok(c.includes('Total,10.00')) })
