const { BUDGET_TYPES } = require('../constants/budget')
const { ERROR_CODES } = require('../constants/errors')
const { AppError } = require('../utils/app-error')

function createBudgetRepository(rootStore) {
  return {
    getAll: () => rootStore.read().data.budgets,
    getById(id) { return this.getAll().find(item => item.id === id) || null },
    getByMonth(month) { return this.getAll().filter(item => item.month === month) },
    getMonthlyBudget(month) { return this.getByMonth(month).find(item => item.type === BUDGET_TYPES.MONTHLY) || null },
    getCategoryBudgets(month) { return this.getByMonth(month).filter(item => item.type === BUDGET_TYPES.CATEGORY) },
    create(budget) { rootStore.updateData(data => ({ ...data, budgets: [...data.budgets, budget] })); return budget },
    update(id, budget) {
      let found = false
      rootStore.updateData(data => ({ ...data, budgets: data.budgets.map(item => { if (item.id !== id) return item; found = true; return budget }) }))
      if (!found) throw new AppError(ERROR_CODES.BUDGET_NOT_FOUND, '预算不存在', { id })
      return budget
    },
    remove(id) {
      let removed = null
      rootStore.updateData(data => ({ ...data, budgets: data.budgets.filter(item => { if (item.id === id) removed = item; return item.id !== id }) }))
      if (!removed) throw new AppError(ERROR_CODES.BUDGET_NOT_FOUND, '预算不存在', { id })
      return removed
    }
  }
}

module.exports = { createBudgetRepository }
