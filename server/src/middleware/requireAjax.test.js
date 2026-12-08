import test from 'node:test'; import assert from 'node:assert/strict'
import { requireAjax } from './requireAjax.js'
const run = (method, headers = {}) => { let out = { next: false }; const res = { status: s => ({ json: b => { out = { status: s, body: b } } }) }; requireAjax({ method, headers }, res, () => { out = { next: true } }); return out }
test('POST without the header is rejected', () => assert.equal(run('POST').status, 403))
test('POST with the header passes', () => assert.equal(run('POST', { 'x-requested-with': 'bizstarter' }).next, true))
test('a wrong header value is rejected', () => assert.equal(run('POST', { 'x-requested-with': 'XMLHttpRequest' }).status, 403))
test('GET is unaffected', () => assert.equal(run('GET').next, true))
