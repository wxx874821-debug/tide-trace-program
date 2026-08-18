const TRANSACTION_TYPES = Object.freeze({
  EXPENSE: 'expense',
  INCOME: 'income',
  TRANSFER: 'transfer'
})

const TRANSACTION_TYPE_VALUES = Object.freeze(Object.values(TRANSACTION_TYPES))

module.exports = { TRANSACTION_TYPES, TRANSACTION_TYPE_VALUES }

