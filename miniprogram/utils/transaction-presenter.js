const { formatMoney, formatSignedMoney } = require('./money')
const { formatDate, formatTime } = require('./date')
const { getPaymentMethod } = require('../constants/payment-methods')

function presentTransaction(transaction) {
  const prefix = transaction.type === 'income' ? '+' : '-'
  return { ...transaction, amountLabel: `${prefix}${formatMoney(transaction.amount)}` }
}

function presentSummary(summary) {
  return {
    expenseLabel: formatMoney(summary.expense),
    incomeLabel: formatMoney(summary.income),
    balanceLabel: formatSignedMoney(summary.balance)
  }
}

function presentDateGroup(group, today = new Date()) {
  const date = new Date(`${group.dateKey}T00:00:00`)
  const todayKey = formatDate(today)
  return {
    ...group,
    dateLabel: group.dateKey === todayKey
      ? '今天'
      : formatDate(new Date(today.getFullYear(), today.getMonth(), today.getDate() - 1)) === group.dateKey
        ? '昨天'
        : `${date.getMonth() + 1} 月 ${date.getDate()} 日`,
    transactions: group.transactions.map(presentTransaction),
    summaryLabels: presentSummary(group.summary)
  }
}

function presentDetail(transaction) {
  const date = new Date(transaction.date)
  return {
    ...presentTransaction(transaction),
    typeLabel: transaction.type === 'income' ? '收入' : '支出',
    dateLabel: formatDate(date),
    timeLabel: formatTime(date),
    tagsLabel: transaction.tags && transaction.tags.length ? transaction.tags.join('、') : '',
    paymentMethodLabel: transaction.paymentMethod && getPaymentMethod(transaction.paymentMethod)
      ? getPaymentMethod(transaction.paymentMethod).label
      : ''
  }
}

module.exports = { presentTransaction, presentSummary, presentDateGroup, presentDetail }
