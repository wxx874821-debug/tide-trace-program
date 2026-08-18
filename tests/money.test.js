const test = require('node:test')
const assert = require('node:assert/strict')
const {
  yuanToCents,
  centsToYuan,
  formatMoney,
  addMoney,
  subtractMoney,
  sumMoney,
  validateMoney
} = require('../miniprogram/utils/money')

test('yuanToCents 精确解析常见金额边界', () => {
  assert.equal(yuanToCents('0'), 0)
  assert.equal(yuanToCents('0.01'), 1)
  assert.equal(yuanToCents('0.1'), 10)
  assert.equal(yuanToCents('0.10'), 10)
  assert.equal(yuanToCents('1'), 100)
  assert.equal(yuanToCents('12.3'), 1230)
  assert.equal(yuanToCents('12.30'), 1230)
  assert.equal(yuanToCents('999999.99'), 99999999)
})

test('金额转换、格式化和整数运算保持精确', () => {
  assert.equal(centsToYuan(1), '0.01')
  assert.equal(formatMoney(1230), '¥12.30')
  assert.equal(addMoney(10, 20), 30)
  assert.equal(subtractMoney(20, 10), 10)
  assert.equal(sumMoney([1, 10, 1230]), 1241)
  assert.equal(validateMoney(0), true)
  assert.equal(validateMoney(0, { allowZero: false }), false)
})

test('拒绝空值、非法数、超限和超过两位小数', () => {
  for (const value of ['', ' ', 'abc', '1.001', '-1', null, undefined, NaN, Infinity, '1000000']) {
    assert.throws(() => yuanToCents(value), error => error.code === 'INVALID_AMOUNT')
  }
})

