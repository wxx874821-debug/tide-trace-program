const { BUDGET_TYPES } = require('../constants/budget')
const { ERROR_CODES } = require('../constants/errors')
const { AppError } = require('../utils/app-error')
const { createBudget } = require('../models/budget')
const { getMonthKey } = require('../utils/date')
const { calculateBudgetSummary, buildBudgetInsights } = require('./budget-calculator')

function createBudgetService(repository, transactionService, categoryRepository, dependencies = {}) {
  function getRequired(id) { const item = repository.getById(id); if (!item) throw new AppError(ERROR_CODES.BUDGET_NOT_FOUND, '预算不存在', { id }); return item }
  function assertUnique(month, type, categoryId, exceptId) {
    const duplicate = repository.getByMonth(month).find(item => item.id !== exceptId && item.type === type && item.categoryId === (categoryId || null))
    if (duplicate) throw new AppError(ERROR_CODES.BUDGET_ALREADY_EXISTS, '这个月已经存在相同预算')
  }
  function assertCategory(categoryId) {
    const category = categoryRepository.getById(categoryId)
    if (!category || category.isArchived) throw new AppError(ERROR_CODES.CATEGORY_NOT_FOUND, '分类不存在或已归档', { categoryId })
    return category
  }

  return {
    getAll: () => repository.getAll(), getById: getRequired, getByMonth: month => repository.getByMonth(month),
    getPlan(month) {
      return { monthlyBudget: repository.getMonthlyBudget(month), categoryBudgets: repository.getCategoryBudgets(month) }
    },
    getMonthlyBudget: month => repository.getMonthlyBudget(month), getCategoryBudgets: month => repository.getCategoryBudgets(month),
    create(input) {
      if (input.type === BUDGET_TYPES.CATEGORY) assertCategory(input.categoryId)
      assertUnique(input.month, input.type, input.categoryId)
      return repository.create(createBudget(input, dependencies))
    },
    update(id, changes) {
      const current = getRequired(id)
      const next = { ...current, amount: changes.amount, id, createdAt: current.createdAt, updatedAt: undefined }
      assertUnique(next.month, next.type, next.categoryId, id)
      return repository.update(id, createBudget(next, dependencies))
    },
    remove: id => repository.remove(id),
    copyPreviousMonth(targetMonth) {
      if (repository.getByMonth(targetMonth).length) throw new AppError(ERROR_CODES.BUDGET_ALREADY_EXISTS, '当前月份已经设置预算')
      const target = new Date(`${targetMonth}-01T00:00:00`)
      const previousMonth = getMonthKey(new Date(target.getFullYear(), target.getMonth() - 1, 1))
      const previous = repository.getByMonth(previousMonth)
      return previous.filter(item => item.type === BUDGET_TYPES.MONTHLY || (categoryRepository.getById(item.categoryId) || {}).isArchived !== true)
        .map(item => this.create({ month: targetMonth, type: item.type, categoryId: item.categoryId, amount: item.amount }))
    },
    getSummary(month, now = new Date()) {
      const monthlyBudget = repository.getMonthlyBudget(month)
      const categoryBudgets = repository.getCategoryBudgets(month)
      const transactions = transactionService.getTransactionsByMonth(new Date(`${month}-01T12:00:00`), { type: 'expense' })
      const spentAmount = transactions.reduce((sum, item) => sum + item.amount, 0)
      const summary = monthlyBudget ? calculateBudgetSummary(monthlyBudget.amount, spentAmount, month, now) : null
      const categories = categoryRepository.getAll({ includeArchived: true })
      const categoryMap = categories.reduce((map, item) => { map[item.id] = item; return map }, Object.create(null))
      const categorySummaries = categoryBudgets.map(budget => {
        const categorySpent = transactions.filter(item => item.categoryId === budget.categoryId).reduce((sum, item) => sum + item.amount, 0)
        return { budget, category: categoryMap[budget.categoryId] || { id: budget.categoryId, name: '未知分类', icon: '?' }, ...calculateBudgetSummary(budget.amount, categorySpent, month, now) }
      })
      return { month, monthlyBudget, summary, categorySummaries, insights: summary ? buildBudgetInsights(summary, categorySummaries) : [] }
    }
  }
}

module.exports = { createBudgetService }
