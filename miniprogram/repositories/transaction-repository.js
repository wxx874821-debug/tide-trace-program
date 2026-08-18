const { ERROR_CODES } = require('../constants/errors')
const { AppError } = require('../utils/app-error')

function createTransactionRepository(rootStore) {
  return {
    getAll() {
      return rootStore.read().data.transactions
    },
    getById(id) {
      return this.getAll().find(item => item.id === id) || null
    },
    create(transaction) {
      rootStore.updateData(data => ({ ...data, transactions: [...data.transactions, transaction] }))
      return transaction
    },
    update(id, transaction) {
      let found = false
      rootStore.updateData(data => ({
        ...data,
        transactions: data.transactions.map(item => {
          if (item.id !== id) return item
          found = true
          return transaction
        })
      }))
      if (!found) throw new AppError(ERROR_CODES.TRANSACTION_NOT_FOUND, '账单不存在', { id })
      return transaction
    },
    remove(id) {
      let removed = null
      rootStore.updateData(data => ({
        ...data,
        transactions: data.transactions.filter(item => {
          if (item.id === id) removed = item
          return item.id !== id
        })
      }))
      if (!removed) throw new AppError(ERROR_CODES.TRANSACTION_NOT_FOUND, '账单不存在', { id })
      return removed
    }
  }
}

module.exports = { createTransactionRepository }

