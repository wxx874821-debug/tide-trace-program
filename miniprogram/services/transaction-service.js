const { ERROR_CODES } = require('../constants/errors')
const { AppError } = require('../utils/app-error')
const { createTransaction } = require('../models/transaction')
const { startOfDay, endOfDay, startOfMonth, endOfMonth } = require('../utils/date')
const {
  queryTransactions, summarizeTransactions, groupTransactionsByDate,
  decorateTransactions, getRecentCategories
} = require('./transaction-query')
const { decorateCategoryIcon } = require('../constants/category-icons')

function createTransactionService(transactionRepository, categoryRepository, dependencies = {}) {
  function getCategorySnapshot() { return categoryRepository.getAll({ includeArchived: true }).map(decorateCategoryIcon) }
  function assertActiveCategory(categoryId) {
    const category = categoryRepository.getById(categoryId)
    if (!category || category.isArchived) throw new AppError(ERROR_CODES.CATEGORY_NOT_FOUND, '分类不存在或已归档', { categoryId })
    return category
  }
  function query(options = {}) {
    return queryTransactions(transactionRepository.getAll(), getCategorySnapshot(), options)
  }
  function getRequired(id) {
    const transaction = transactionRepository.getById(id)
    if (!transaction) throw new AppError(ERROR_CODES.TRANSACTION_NOT_FOUND, '账单不存在', { id })
    return transaction
  }

  return {
    getAll: () => transactionRepository.getAll(),
    getDomainSnapshot() {
      return { transactions: transactionRepository.getAll(), categories: getCategorySnapshot() }
    },
    query,
    getTransactionsByDateRange(startDate, endDate, options = {}) { return query({ ...options, startDate, endDate }) },
    getTransactionsByMonth(date, options = {}) { return query({ ...options, startDate: startOfMonth(date), endDate: endOfMonth(date) }) },
    getTransactionsByDay(date, options = {}) { return query({ ...options, startDate: startOfDay(date), endDate: endOfDay(date) }) },
    getRecentTransactions(limit = 5, options = {}) {
      return decorateTransactions(query(options).slice(0, limit), getCategorySnapshot())
    },
    getTransactionsByCategory(categoryId, options = {}) { return query({ ...options, categoryIds: [categoryId] }) },
    getTransactionsByType(type, options = {}) { return query({ ...options, type }) },
    searchTransactions(keyword, options = {}) { return query({ ...options, keyword }) },
    getDailySummary(date = new Date(), options = {}) { return summarizeTransactions(this.getTransactionsByDay(date, options)) },
    getMonthlySummary(date = new Date(), options = {}) { return summarizeTransactions(this.getTransactionsByMonth(date, options)) },
    getRecentCategories(type, now = new Date(), limit = 4) {
      return getRecentCategories(transactionRepository.getAll(), categoryRepository.getAll().map(decorateCategoryIcon), type, now, limit)
    },
    getHomeSnapshot(date = new Date(), limit = 5) {
      const transactions = transactionRepository.getAll()
      const categories = getCategorySnapshot()
      const daily = queryTransactions(transactions, categories, { startDate: startOfDay(date), endDate: endOfDay(date) })
      const monthly = queryTransactions(transactions, categories, { startDate: startOfMonth(date), endDate: endOfMonth(date) })
      return {
        daily: summarizeTransactions(daily),
        monthly: summarizeTransactions(monthly),
        recent: decorateTransactions(queryTransactions(transactions, categories).slice(0, limit), categories)
      }
    },
    getLedger(date = new Date(), options = {}) {
      const categories = getCategorySnapshot()
      const monthlyTransactions = queryTransactions(transactionRepository.getAll(), categories, {
        startDate: startOfMonth(date),
        endDate: endOfMonth(date)
      })
      const transactions = queryTransactions(monthlyTransactions, categories, options)
      const decorated = decorateTransactions(transactions, categories)
      return {
        summary: summarizeTransactions(transactions),
        groups: groupTransactionsByDate(decorated),
        total: transactions.length,
        monthTotal: monthlyTransactions.length
      }
    },
    getById: getRequired,
    create(input) {
      assertActiveCategory(input && input.categoryId)
      return transactionRepository.create(createTransaction(input, dependencies))
    },
    update(id, changes) {
      const current = getRequired(id)
      const next = { ...current, ...changes, id, createdAt: current.createdAt, updatedAt: undefined }
      if (next.categoryId !== current.categoryId) assertActiveCategory(next.categoryId)
      else if (!categoryRepository.getById(next.categoryId)) throw new AppError(ERROR_CODES.CATEGORY_NOT_FOUND, '分类不存在', { categoryId: next.categoryId })
      return transactionRepository.update(id, createTransaction(next, dependencies))
    },
    remove: id => transactionRepository.remove(id)
  }
}

module.exports = { createTransactionService }
