const { BUDGET_TYPES, BUDGET_TYPE_VALUES } = require('../constants/budget')
const { ERROR_CODES } = require('../constants/errors')
const { AppError } = require('../utils/app-error')
const { createId } = require('../utils/id')
const { validateMoney } = require('../utils/money')

const MONTH_PATTERN = /^\d{4}-(0[1-9]|1[0-2])$/

function validateBudget(budget) {
  if (!budget || !BUDGET_TYPE_VALUES.includes(budget.type)) throw new AppError(ERROR_CODES.INVALID_BUDGET_TYPE, '预算类型无效')
  if (!MONTH_PATTERN.test(budget.month)) throw new AppError(ERROR_CODES.INVALID_BUDGET_MONTH, '预算月份无效')
  if (!validateMoney(budget.amount, { allowZero: false })) throw new AppError(ERROR_CODES.INVALID_BUDGET_AMOUNT, '预算金额必须是大于零的整数分')
  if (budget.type === BUDGET_TYPES.CATEGORY && (!budget.categoryId || typeof budget.categoryId !== 'string')) {
    throw new AppError(ERROR_CODES.INVALID_CATEGORY, '分类预算必须选择分类')
  }
  if (budget.type === BUDGET_TYPES.MONTHLY && budget.categoryId !== null) throw new AppError(ERROR_CODES.INVALID_CATEGORY, '月总预算不能包含分类')
  return true
}

function createBudget(input, dependencies = {}) {
  const now = dependencies.now || (() => new Date())
  const idFactory = dependencies.idFactory || createId
  const timestamp = now().toISOString()
  const budget = {
    id: input && input.id ? input.id : idFactory('bdg'),
    month: input && input.month,
    type: input && input.type,
    categoryId: input && input.type === BUDGET_TYPES.CATEGORY ? input.categoryId : null,
    amount: input && input.amount,
    createdAt: input && input.createdAt ? input.createdAt : timestamp,
    updatedAt: input && input.updatedAt ? input.updatedAt : timestamp
  }
  validateBudget(budget)
  return budget
}

module.exports = { MONTH_PATTERN, createBudget, validateBudget }
