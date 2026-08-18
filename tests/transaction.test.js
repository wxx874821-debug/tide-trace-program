const test = require('node:test')
const assert = require('node:assert/strict')
const { createMemoryStorage } = require('./helpers')
const { initializeApp } = require('../miniprogram/services/app-initialization-service')
const { createTransactionRepository } = require('../miniprogram/repositories/transaction-repository')
const { createTransactionService } = require('../miniprogram/services/transaction-service')
const { createTransaction, validateTransaction } = require('../miniprogram/models/transaction')

function setup() {
  const context = initializeApp({ storageApi: createMemoryStorage() })
  const repository = createTransactionRepository(context.rootStore)
  const service = createTransactionService(repository, context.categoryRepository)
  return { ...context, repository, service }
}

test('Transaction Model 创建整数分交易并验证字段', () => {
  const transaction = createTransaction({ type: 'expense', amount: 1230, categoryId: 'cat_1' })
  assert.equal(transaction.amount, 1230)
  assert.equal(validateTransaction(transaction), true)
  assert.throws(
    () => createTransaction({ type: 'expense', amount: 12.3, categoryId: 'cat_1' }),
    error => error.code === 'INVALID_AMOUNT'
  )
  assert.throws(
    () => createTransaction({ type: 'unknown', amount: 100, categoryId: 'cat_1' }),
    error => error.code === 'INVALID_TRANSACTION_TYPE'
  )
})

test('Transaction Service 经 Repository 完成 CRUD 并持久化', () => {
  const { service, categoryRepository } = setup()
  const categoryId = categoryRepository.getByType('expense')[0].id
  const created = service.create({ type: 'expense', amount: 1, categoryId, note: '测试' })
  assert.equal(service.getById(created.id).amount, 1)
  const updated = service.update(created.id, { amount: 10 })
  assert.equal(updated.amount, 10)
  assert.equal(service.getAll().length, 1)
  assert.equal(service.remove(created.id).id, created.id)
  assert.equal(service.getAll().length, 0)
})

test('Transaction Service 拒绝不存在的分类和交易', () => {
  const { service } = setup()
  assert.throws(
    () => service.create({ type: 'expense', amount: 100, categoryId: 'missing' }),
    error => error.code === 'CATEGORY_NOT_FOUND'
  )
  assert.throws(() => service.getById('missing'), error => error.code === 'TRANSACTION_NOT_FOUND')
})

test('Transaction Model 拒绝未来时间', () => {
  const now = () => new Date('2026-08-13T10:00:00.000Z')
  assert.throws(
    () => createTransaction(
      { type: 'expense', amount: 100, categoryId: 'cat_1', date: '2026-08-13T10:00:01.000Z' },
      { now }
    ),
    error => error.code === 'INVALID_DATE'
  )
})

test('支付方式只接受受控英文枚举', () => {
  assert.equal(createTransaction({ type: 'expense', amount: 100, categoryId: 'cat_1', paymentMethod: 'wechat' }).paymentMethod, 'wechat')
  assert.throws(() => createTransaction({ type: 'expense', amount: 100, categoryId: 'cat_1', paymentMethod: '微信支付' }), error => error.code === 'INVALID_PAYMENT_METHOD')
})

test('跨月编辑保持 id/createdAt 并移动月汇总', () => {
  const { service, categoryRepository } = setup()
  const categoryId = categoryRepository.getByType('expense')[0].id
  const july = new Date(2026, 6, 31, 12)
  const august = new Date(2026, 7, 13, 12)
  const created = service.create({ type: 'expense', amount: 2800, categoryId, date: august.toISOString() })
  const updated = service.update(created.id, { date: july.toISOString() })
  assert.equal(updated.id, created.id)
  assert.equal(updated.createdAt, created.createdAt)
  assert.notEqual(updated.updatedAt, undefined)
  assert.equal(service.getMonthlySummary(august).expense, 0)
  assert.equal(service.getMonthlySummary(july).expense, 2800)
})
