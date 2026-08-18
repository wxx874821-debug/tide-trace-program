const test = require('node:test')
const assert = require('node:assert/strict')
const { formatMoney } = require('../miniprogram/utils/money')
const { presentTransaction, presentSummary } = require('../miniprogram/utils/transaction-presenter')

test('金额展示有两位小数和千位分隔', () => {
  assert.equal(formatMoney(1), '¥0.01')
  assert.equal(formatMoney(1230), '¥12.30')
  assert.equal(formatMoney(99999999), '¥999,999.99')
})

test('收入支出符号及负结余展示正确', () => {
  assert.equal(presentTransaction({ type: 'expense', amount: 2350 }).amountLabel, '-¥23.50')
  assert.equal(presentTransaction({ type: 'income', amount: 1000 }).amountLabel, '+¥10.00')
  assert.equal(presentSummary({ expense: 2000, income: 1000, balance: -1000 }).balanceLabel, '-¥10.00')
})

