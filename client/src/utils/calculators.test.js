import test from 'node:test'; import assert from 'node:assert/strict'
import * as c from './calculators.js'
import { TOOLS } from '../features/tools/toolsConfig.js'
test('profit', () => assert.deepEqual(c.profit({cost:60,price:100,qty:10,expenses:100}), {revenue:1000,totalCost:600,gross:400,net:300,margin:30}))
test('profit zero revenue', () => assert.equal(c.profit({cost:1,price:0,qty:0}).margin, 0))
test('markup', () => assert.equal(c.markup({cost:200,percent:25}).sellingPrice, 250))
test('markup zero cost', () => assert.ok(c.markupFromPrice({cost:0,price:5}).error))
test('vat exclusive', () => assert.deepEqual(c.vat({amount:1000,rate:10,inclusive:false}), {before:1000,tax:100,final:1100}))
test('vat inclusive', () => assert.deepEqual(c.vat({amount:1100,rate:10,inclusive:true}), {before:1000,tax:100,final:1100}))
test('discount', () => assert.equal(c.discount({price:5000,percent:20}).finalPrice, 4000))
test('break-even', () => assert.deepEqual(c.breakEven({fixed:10000,price:50,variable:30}), {contributionMargin:20,breakEvenQty:500,breakEvenRevenue:25000}))
test('break-even guard', () => assert.ok(c.breakEven({fixed:1,price:5,variable:5}).error))
test('all configured dashboard calculators return usable results', () => {
  const calculators = TOOLS.filter(tool => (tool.fields || tool.modes) && !tool.doc)
  assert.equal(calculators.length, 5)
  for (const tool of calculators) {
    const modes = tool.modes ? Object.entries(tool.modes) : [['default', tool]]
    for (const [mode, calculation] of modes) {
      const values = Object.fromEntries(calculation.fields.map(field => [field.k, field.bool ? false : ({ cost: 20, price: 40, qty: 2, expenses: 5, percent: 25, amount: 100, rate: 10, fixed: 100, variable: 20 }[field.k] ?? 10)]))
      const result = calculation.run(values, 'NGN')
      assert.ok(Array.isArray(result) && result.length > 0, `${tool.slug} (${mode}) should return results`)
    }
  }
})
