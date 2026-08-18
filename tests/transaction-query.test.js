const test = require('node:test')
const assert = require('node:assert/strict')
const {
  sortTransactions,
  summarizeTransactions,
  groupTransactionsByDate,
  getDailySummary,
  getMonthlySummary,
  decorateTransactions
  ,queryTransactions,
  getRecentCategories
} = require('../miniprogram/services/transaction-query')

const transactions = [
  { id: '1', type: 'expense', amount: 2350, categoryId: 'food', date: '2026-08-13T12:00:00.000Z', createdAt: '2026-08-13T12:00:01.000Z' },
  { id: '2', type: 'income', amount: 10000, categoryId: 'salary', date: '2026-08-13T13:00:00.000Z', createdAt: '2026-08-13T13:00:01.000Z' },
  { id: '3', type: 'expense', amount: 400, categoryId: 'missing', date: '2026-07-31T12:00:00.000Z', createdAt: '2026-07-31T12:00:01.000Z' }
]

test('交易按日期和时间最新优先排序', () => {
  assert.deepEqual(sortTransactions(transactions).map(item => item.id), ['2', '1', '3'])
})

test('组合查询同时支持日期、类型、分类、支付方式和关键词', () => {
  const categories = [{ id: 'food', name: '餐饮' }, { id: 'salary', name: '工资' }]
  const source = [
    { ...transactions[0], note: '麦当劳', paymentMethod: 'wechat' },
    { ...transactions[1], note: '八月工资', paymentMethod: 'bank_card' },
    transactions[2]
  ]
  const result = queryTransactions(source, categories, {
    startDate: '2026-08-01T00:00:00.000Z', endDate: '2026-08-31T23:59:59.999Z',
    type: 'expense', categoryIds: ['food'], paymentMethods: ['wechat'], keyword: '麦当劳'
  })
  assert.deepEqual(result.map(item => item.id), ['1'])
  assert.deepEqual(queryTransactions(source, categories, { keyword: '餐饮' }).map(item => item.id), ['1'])
})

test('最近分类仅统计近 30 天且排除归档分类', () => {
  const now = new Date('2026-08-13T12:00:00.000Z')
  const categories = [
    { id: 'food', type: 'expense', isArchived: false },
    { id: 'travel', type: 'expense', isArchived: false },
    { id: 'old', type: 'expense', isArchived: true }
  ]
  const source = [
    { type: 'expense', categoryId: 'food', date: '2026-08-12T12:00:00.000Z' },
    { type: 'expense', categoryId: 'food', date: '2026-08-11T12:00:00.000Z' },
    { type: 'expense', categoryId: 'travel', date: '2026-08-13T10:00:00.000Z' },
    { type: 'expense', categoryId: 'old', date: '2026-08-13T11:00:00.000Z' }
  ]
  assert.deepEqual(getRecentCategories(source, categories, 'expense', now).map(item => item.id), ['travel', 'food'])
})

test('汇总只使用整数分并计算收入、支出、结余', () => {
  assert.deepEqual(summarizeTransactions(transactions), { expense: 2750, income: 10000, balance: 7250 })
})

test('日汇总和月汇总正确处理跨日跨月', () => {
  const localDay = new Date(2026, 7, 13, 12)
  const dailyTransactions = [
    { type: 'expense', amount: 1, date: new Date(2026, 7, 13, 0, 0, 0, 0).toISOString() },
    { type: 'income', amount: 10, date: new Date(2026, 7, 13, 23, 59, 59, 999).toISOString() },
    { type: 'expense', amount: 100, date: new Date(2026, 7, 14, 0, 0, 0, 0).toISOString() }
  ]
  assert.deepEqual(getDailySummary(dailyTransactions, localDay), { expense: 1, income: 10, balance: 9 })
  assert.deepEqual(getMonthlySummary(dailyTransactions, localDay), { expense: 101, income: 10, balance: -91 })
})

test('日期分组保持组内最新优先', () => {
  const localTransactions = [
    { id: 'early', type: 'expense', amount: 1, date: new Date(2026, 7, 13, 8).toISOString(), createdAt: new Date(2026, 7, 13, 8).toISOString() },
    { id: 'late', type: 'expense', amount: 2, date: new Date(2026, 7, 13, 20).toISOString(), createdAt: new Date(2026, 7, 13, 20).toISOString() },
    { id: 'previous', type: 'income', amount: 3, date: new Date(2026, 7, 12, 20).toISOString(), createdAt: new Date(2026, 7, 12, 20).toISOString() }
  ]
  const groups = groupTransactionsByDate(localTransactions)
  assert.deepEqual(groups.map(group => group.dateKey), ['2026-08-13', '2026-08-12'])
  assert.deepEqual(groups[0].transactions.map(item => item.id), ['late', 'early'])
})

test('分类映射不复制进 Transaction，并兼容已删除分类', () => {
  const decorated = decorateTransactions(transactions, [{ id: 'food', name: '餐饮', icon: '餐' }])
  assert.equal(decorated[0].category.name, '餐饮')
  assert.equal(decorated[2].category.name, '未知分类')
  assert.equal(transactions[0].category, undefined)
})
