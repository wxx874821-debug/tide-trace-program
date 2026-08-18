const test = require('node:test')
const assert = require('node:assert/strict')
const { appendAmountKey, displayAmount } = require('../miniprogram/utils/amount-input')

test('自定义金额键盘形成 23.5 并展示为 ¥23.50', () => {
  let value = '0'
  for (const key of ['2', '3', '.', '5']) value = appendAmountKey(value, key)
  assert.equal(value, '23.5')
  assert.equal(displayAmount(value), '¥23.50')
})

test('金额键盘拒绝多个小数点、第三位小数和超限数字', () => {
  assert.equal(appendAmountKey('12.3', '.'), '12.3')
  assert.equal(appendAmountKey('12.34', '5'), '12.34')
  assert.equal(appendAmountKey('999999.99', '9'), '999999.99')
  assert.equal(appendAmountKey('0', '.'), '0.')
})

test('删除键保持稳定的 0 状态', () => {
  assert.equal(appendAmountKey('1', 'delete'), '0')
  assert.equal(appendAmountKey('0', 'delete'), '0')
})

