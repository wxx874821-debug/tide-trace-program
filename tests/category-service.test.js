const test = require('node:test')
const assert = require('node:assert/strict')
const { createMemoryStorage } = require('./helpers')
const { initializeApp } = require('../miniprogram/services/app-initialization-service')

function setup() { return initializeApp({ storageApi: createMemoryStorage() }) }

test('分类支持新增、编辑和上下排序', () => {
  const { categoryService } = setup()
  const created = categoryService.create({ name: '咖啡', icon: '咖', type: 'expense' })
  assert.equal(categoryService.getById(created.id).isDefault, false)
  const edited = categoryService.update(created.id, { name: '手冲咖啡', icon: '冲', type: 'income', isDefault: true })
  assert.equal(edited.type, 'expense')
  assert.equal(edited.isDefault, false)
  const before = categoryService.getByType('expense').map(item => item.id)
  categoryService.move(created.id, 'up')
  const after = categoryService.getByType('expense').map(item => item.id)
  assert.equal(after.indexOf(created.id), before.indexOf(created.id) - 1)
})

test('同类型分类名称不能重复', () => {
  const { categoryService } = setup()
  assert.throws(() => categoryService.create({ name: ' 餐饮 ', icon: '餐', type: 'expense' }), error => error.code === 'DUPLICATE_CATEGORY_NAME')
  assert.doesNotThrow(() => categoryService.create({ name: '餐饮', icon: '餐', type: 'income' }))
})

test('归档分类不再出现在新记账列表但历史交易仍能映射', () => {
  const { categoryService, transactionService } = setup()
  const category = categoryService.create({ name: '咖啡', icon: '咖', type: 'expense' })
  const transaction = transactionService.create({ type: 'expense', amount: 1800, categoryId: category.id })
  categoryService.archive(category.id)
  assert.equal(categoryService.getByType('expense').some(item => item.id === category.id), false)
  assert.equal(categoryService.getById(category.id).isArchived, true)
  assert.equal(transactionService.getRecentTransactions(10).find(item => item.id === transaction.id).category.name, '咖啡')
  assert.throws(() => transactionService.create({ type: 'expense', amount: 100, categoryId: category.id }), error => error.code === 'CATEGORY_NOT_FOUND')
})
