const { formatDate, formatTime, startOfDay, endOfDay, startOfMonth, endOfMonth } = require('../utils/date')
const { UNKNOWN_CATEGORY } = require('../constants/category')

function sortTransactions(transactions, sort = 'date_desc') {
  const direction = sort === 'date_asc' ? 1 : -1
  return transactions.slice().sort((left, right) => {
    const dateDifference = new Date(left.date).getTime() - new Date(right.date).getTime()
    if (dateDifference !== 0) return dateDifference * direction
    return (new Date(left.createdAt).getTime() - new Date(right.createdAt).getTime()) * direction
  })
}

function filterByRange(transactions, start, end) {
  const startTime = new Date(start).getTime()
  const endTime = new Date(end).getTime()
  return transactions.filter(item => {
    const time = new Date(item.date).getTime()
    return time >= startTime && time <= endTime
  })
}

function queryTransactions(transactions, categories, options = {}) {
  const categoryMap = categories.reduce((map, category) => { map[category.id] = category; return map }, Object.create(null))
  const keyword = String(options.keyword || '').trim().toLocaleLowerCase()
  return sortTransactions(transactions.filter(item => {
    const time = new Date(item.date).getTime()
    if (options.startDate && time < new Date(options.startDate).getTime()) return false
    if (options.endDate && time > new Date(options.endDate).getTime()) return false
    if (options.type && item.type !== options.type) return false
    if (options.categoryIds && options.categoryIds.length && !options.categoryIds.includes(item.categoryId)) return false
    if (options.paymentMethods && options.paymentMethods.length && !options.paymentMethods.includes(item.paymentMethod)) return false
    if (keyword) {
      const categoryName = categoryMap[item.categoryId] ? categoryMap[item.categoryId].name : ''
      if (!`${item.note || ''} ${categoryName}`.toLocaleLowerCase().includes(keyword)) return false
    }
    return true
  }), options.sort)
}

function summarizeTransactions(transactions) {
  return transactions.reduce((summary, item) => {
    if (item.type === 'expense') summary.expense += item.amount
    if (item.type === 'income') summary.income += item.amount
    summary.balance = summary.income - summary.expense
    return summary
  }, { expense: 0, income: 0, balance: 0 })
}

function groupTransactionsByDate(transactions) {
  const groups = []
  const indexes = Object.create(null)
  for (const transaction of sortTransactions(transactions)) {
    const key = formatDate(transaction.date)
    if (indexes[key] === undefined) {
      indexes[key] = groups.length
      groups.push({ dateKey: key, transactions: [] })
    }
    groups[indexes[key]].transactions.push(transaction)
  }
  return groups.map(group => ({ ...group, summary: summarizeTransactions(group.transactions) }))
}

function getDailySummary(transactions, date) {
  return summarizeTransactions(filterByRange(transactions, startOfDay(date), endOfDay(date)))
}

function getMonthlySummary(transactions, date) {
  return summarizeTransactions(filterByRange(transactions, startOfMonth(date), endOfMonth(date)))
}

function decorateTransactions(transactions, categories) {
  const categoryMap = categories.reduce((map, category) => { map[category.id] = category; return map }, Object.create(null))
  return transactions.map(item => {
    const category = categoryMap[item.categoryId]
    if (!category && typeof console !== 'undefined' && console.warn) console.warn('Transaction 引用了不存在的分类', item.categoryId)
    return { ...item, category: category || { ...UNKNOWN_CATEGORY, id: item.categoryId }, timeLabel: formatTime(item.date) }
  })
}

function getRecentCategories(transactions, categories, type, now = new Date(), limit = 4) {
  const activeIds = new Set(categories.filter(item => item.type === type && !item.isArchived).map(item => item.id))
  const cutoff = now.getTime() - 30 * 24 * 60 * 60 * 1000
  const usage = Object.create(null)
  for (const item of transactions) {
    const time = new Date(item.date).getTime()
    if (item.type !== type || time < cutoff || time > now.getTime() || !activeIds.has(item.categoryId)) continue
    const current = usage[item.categoryId] || { count: 0, lastUsedAt: 0 }
    current.count += 1
    current.lastUsedAt = Math.max(current.lastUsedAt, time)
    usage[item.categoryId] = current
  }
  return categories.filter(item => usage[item.id]).sort((a, b) =>
    usage[b.id].lastUsedAt - usage[a.id].lastUsedAt || usage[b.id].count - usage[a.id].count
  ).slice(0, limit)
}

module.exports = {
  sortTransactions, filterByRange, queryTransactions, summarizeTransactions, groupTransactionsByDate,
  getDailySummary, getMonthlySummary, decorateTransactions, getRecentCategories
}
