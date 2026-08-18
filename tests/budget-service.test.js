const test = require('node:test')
const assert = require('node:assert/strict')
const { createMemoryStorage } = require('./helpers')
const { initializeApp } = require('../miniprogram/services/app-initialization-service')

function setup() { return initializeApp({ storageApi: createMemoryStorage() }) }

test('Budget CRUD、唯一性和整数分校验', () => {
  const { budgetService } = setup()
  const created = budgetService.create({ month: '2026-08', type: 'monthly', amount: 300000 })
  assert.equal(budgetService.getMonthlyBudget('2026-08').id, created.id)
  assert.throws(() => budgetService.create({ month: '2026-08', type: 'monthly', amount: 1 }), error => error.code === 'BUDGET_ALREADY_EXISTS')
  assert.equal(budgetService.update(created.id, { amount: 350000 }).amount, 350000)
  assert.equal(budgetService.remove(created.id).id, created.id)
  assert.throws(() => budgetService.getById(created.id), error => error.code === 'BUDGET_NOT_FOUND')
  assert.throws(() => budgetService.create({ month: '2026-13', type: 'monthly', amount: 100 }), error => error.code === 'INVALID_BUDGET_MONTH')
  assert.throws(() => budgetService.create({ month: '2026-08', type: 'monthly', amount: 0 }), error => error.code === 'INVALID_BUDGET_AMOUNT')
})

test('分类预算动态计算并保留归档分类历史', () => {
  const { budgetService, categoryService, transactionService } = setup()
  const category = categoryService.create({ name: '咖啡', icon: '咖', type: 'expense' })
  budgetService.create({ month: '2026-08', type: 'category', categoryId: category.id, amount: 10000 })
  transactionService.create({ type: 'expense', amount: 8000, categoryId: category.id, date: new Date(2026, 7, 10).toISOString() })
  categoryService.archive(category.id)
  const item = budgetService.getSummary('2026-08', new Date(2026, 7, 13)).categorySummaries[0]
  assert.equal(item.category.name, '咖啡')
  assert.equal(item.spentAmount, 8000)
  assert.equal(item.remainingAmount, 2000)
  assert.throws(() => budgetService.create({ month: '2026-09', type: 'category', categoryId: category.id, amount: 10000 }), error => error.code === 'CATEGORY_NOT_FOUND')
})

test('沿用上月预算创建独立总预算和分类预算', () => {
  const { budgetService, categoryService } = setup()
  const category = categoryService.getByType('expense')[0]
  const julyMonthly = budgetService.create({ month: '2026-07', type: 'monthly', amount: 300000 })
  budgetService.create({ month: '2026-07', type: 'category', categoryId: category.id, amount: 80000 })
  const copied = budgetService.copyPreviousMonth('2026-08')
  assert.equal(copied.length, 2)
  assert.notEqual(budgetService.getMonthlyBudget('2026-08').id, julyMonthly.id)
  budgetService.update(budgetService.getMonthlyBudget('2026-08').id, { amount: 350000 })
  assert.equal(budgetService.getMonthlyBudget('2026-07').amount, 300000)
})

test('交易新增、修改跨月和删除会实时改变预算汇总', () => {
  const { budgetService, categoryService, transactionService } = setup()
  const category = categoryService.getByType('expense')[0]
  budgetService.create({ month: '2026-07', type: 'monthly', amount: 10000 })
  budgetService.create({ month: '2026-08', type: 'monthly', amount: 10000 })
  const transaction = transactionService.create({ type: 'expense', amount: 2350, categoryId: category.id, date: new Date(2026, 7, 13).toISOString() })
  assert.equal(budgetService.getSummary('2026-08', new Date(2026, 7, 13)).summary.spentAmount, 2350)
  transactionService.update(transaction.id, { amount: 1000, date: new Date(2026, 6, 31).toISOString() })
  assert.equal(budgetService.getSummary('2026-08', new Date(2026, 7, 13)).summary.spentAmount, 0)
  assert.equal(budgetService.getSummary('2026-07', new Date(2026, 7, 13)).summary.spentAmount, 1000)
  transactionService.remove(transaction.id)
  assert.equal(budgetService.getSummary('2026-07', new Date(2026, 7, 13)).summary.spentAmount, 0)
})
