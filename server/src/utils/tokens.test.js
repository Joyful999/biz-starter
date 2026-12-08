import test from 'node:test'; import assert from 'node:assert/strict'
import { randomToken, hashToken } from './tokens.js'
test('tokens are unique and long', () => { const a = randomToken(), b = randomToken(); assert.notEqual(a, b); assert.ok(a.length >= 64) })
test('hash is deterministic and not the raw token', () => { const t = randomToken(); assert.equal(hashToken(t), hashToken(t)); assert.notEqual(hashToken(t), t) })
