const { ERROR_CODES } = require('../constants/errors')
const { TRANSACTION_TYPE_VALUES } = require('../constants/transaction')
const { AppError } = require('../utils/app-error')
const { createId } = require('../utils/id')
const { validateMoney } = require('../utils/money')
const { PAYMENT_METHOD_VALUES } = require('../constants/payment-methods')

function validateTransaction(transaction, dependencies = {}) {
  if (!transaction || !TRANSACTION_TYPE_VALUES.includes(transaction.type)) {
    throw new AppError(ERROR_CODES.INVALID_TRANSACTION_TYPE, '交易类型无效')
  }
  if (!validateMoney(transaction.amount, { allowZero: false })) {
    throw new AppError(ERROR_CODES.INVALID_AMOUNT, '交易金额必须是大于零的整数分')
  }
  if (typeof transaction.categoryId !== 'string' || !transaction.categoryId) throw new TypeError('交易分类不能为空')
  const date = new Date(transaction.date)
  const now = dependencies.now || (() => new Date())
  if (Number.isNaN(date.getTime()) || date.getTime() > now().getTime()) {
    throw new AppError(ERROR_CODES.INVALID_DATE, '交易时间无效或晚于当前时间')
  }
  if (transaction.tags !== undefined && !Array.isArray(transaction.tags)) throw new TypeError('交易标签必须是数组')
  if (transaction.paymentMethod !== null && transaction.paymentMethod !== '' && !PAYMENT_METHOD_VALUES.includes(transaction.paymentMethod)) {
    throw new AppError(ERROR_CODES.INVALID_PAYMENT_METHOD, '支付方式无效')
  }
  return true
}

function createTransaction(input, dependencies = {}) {
  const now = dependencies.now || (() => new Date())
  const idFactory = dependencies.idFactory || createId
  const timestamp = now().toISOString()
  const transaction = {
    id: input && input.id ? input.id : idFactory('txn'),
    type: input && input.type,
    amount: input && input.amount,
    categoryId: input && input.categoryId,
    note: input && typeof input.note === 'string' ? input.note.trim() : '',
    paymentMethod: input && input.paymentMethod ? input.paymentMethod : null,
    accountId: input && input.accountId ? input.accountId : null,
    tags: input && Array.isArray(input.tags) ? input.tags.slice() : [],
    date: input && input.date ? new Date(input.date).toISOString() : timestamp,
    createdAt: input && input.createdAt ? input.createdAt : timestamp,
    updatedAt: input && input.updatedAt ? input.updatedAt : timestamp
  }
  validateTransaction(transaction, { now })
  return transaction
}

module.exports = { createTransaction, validateTransaction }
