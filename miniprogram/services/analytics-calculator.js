const { queryTransactions, summarizeTransactions } = require('./transaction-query')
const { calculateBudgetSummary } = require('./budget-calculator')
const { parseMonthKey, shiftMonth, getMonthKey, getTrailingMonthKeys, startOfMonth, endOfMonth, formatDate } = require('../utils/date')
const { UNKNOWN_CATEGORY } = require('../constants/category')

const WEEKDAYS = ['周日', '周一', '周二', '周三', '周四', '周五', '周六']

function formatPercentage(ratio) {
  if (!Number.isFinite(ratio)) return '—'
  const value = Math.round(ratio * 1000) / 10
  return `${Number.isInteger(value) ? value.toFixed(0) : value.toFixed(1)}%`
}

function monthTransactions(transactions, categories, month, type) {
  const date = parseMonthKey(month)
  return queryTransactions(transactions, categories, { startDate: startOfMonth(date), endDate: endOfMonth(date), type })
}

function aggregateCategories(expenses, categories) {
  const map = categories.reduce((result, item) => { result[item.id] = item; return result }, Object.create(null))
  const groups = Object.create(null)
  expenses.forEach(item => {
    const key = item.categoryId || 'unknown'
    if (!groups[key]) groups[key] = { category: map[key] || { ...UNKNOWN_CATEGORY, id: key }, amount: 0, count: 0 }
    groups[key].amount += item.amount
    groups[key].count += 1
  })
  const total = expenses.reduce((sum, item) => sum + item.amount, 0)
  const ranked = Object.values(groups).sort((a, b) => b.amount - a.amount || b.count - a.count || a.category.name.localeCompare(b.category.name))
    .map((item, index) => ({ ...item, rank: index + 1, ratio: total ? item.amount / total : 0 }))
  if (ranked.length <= 5) return ranked
  const otherItems = ranked.slice(5)
  const otherAmount = otherItems.reduce((sum, item) => sum + item.amount, 0)
  return ranked.slice(0, 5).concat({ category: { id: 'other', name: '其他', icon: '···' }, amount: otherAmount, count: otherItems.reduce((sum, item) => sum + item.count, 0), ratio: total ? otherAmount / total : 0, rank: 6, isOther: true })
}

function buildTrend(transactions, categories, month) {
  return getTrailingMonthKeys(month, 6).map(key => ({ month: key, amount: monthTransactions(transactions, categories, key, 'expense').reduce((sum, item) => sum + item.amount, 0) }))
}

function comparisonRange(month, now) {
  const target = parseMonthKey(month)
  const currentMonth = getMonthKey(now)
  const previousMonth = shiftMonth(month, -1)
  const previous = parseMonthKey(previousMonth)
  const isCurrent = month === currentMonth
  const targetEndDay = isCurrent ? Math.min(now.getDate(), endOfMonth(target).getDate()) : endOfMonth(target).getDate()
  const previousEndDay = isCurrent ? Math.min(targetEndDay, endOfMonth(previous).getDate()) : endOfMonth(previous).getDate()
  return {
    currentStart: startOfMonth(target), currentEnd: new Date(target.getFullYear(), target.getMonth(), targetEndDay, 23, 59, 59, 999),
    previousStart: startOfMonth(previous), previousEnd: new Date(previous.getFullYear(), previous.getMonth(), previousEndDay, 23, 59, 59, 999),
    previousMonth, isSamePeriod: isCurrent
  }
}

function buildComparison(transactions, categories, month, now) {
  const range = comparisonRange(month, now)
  const currentAmount = queryTransactions(transactions, categories, { startDate: range.currentStart, endDate: range.currentEnd, type: 'expense' }).reduce((sum, item) => sum + item.amount, 0)
  const previousAmount = queryTransactions(transactions, categories, { startDate: range.previousStart, endDate: range.previousEnd, type: 'expense' }).reduce((sum, item) => sum + item.amount, 0)
  return { ...range, currentAmount, previousAmount, difference: currentAmount - previousAmount, ratio: previousAmount ? (currentAmount - previousAmount) / previousAmount : null, hasPreviousRecord: previousAmount > 0 }
}

function buildDaily(expenses, month, now) {
  const amounts = Object.create(null)
  expenses.forEach(item => { const key = formatDate(item.date); amounts[key] = (amounts[key] || 0) + item.amount })
  const entries = Object.keys(amounts).map(date => ({ date, amount: amounts[date] })).sort((a, b) => b.amount - a.amount || a.date.localeCompare(b.date))
  const target = parseMonthKey(month)
  const calendarDays = month === getMonthKey(now) ? Math.min(now.getDate(), endOfMonth(target).getDate()) : endOfMonth(target).getDate()
  const total = expenses.reduce((sum, item) => sum + item.amount, 0)
  return { highestDay: entries[0] || null, activeDays: entries.length, calendarDays, averageAmount: calendarDays ? Math.round(total / calendarDays) : 0, entries }
}

function buildWeekdays(expenses) {
  const rows = WEEKDAYS.map((label, day) => ({ day, label, amount: 0, count: 0 }))
  expenses.forEach(item => { const row = rows[new Date(item.date).getDay()]; row.amount += item.amount; row.count += 1 })
  const highest = rows.slice().sort((a, b) => b.amount - a.amount)[0]
  const total = expenses.reduce((sum, item) => sum + item.amount, 0)
  const weekendAmount = rows[0].amount + rows[6].amount
  return { rows, highest, weekendAmount, weekendRatio: total ? weekendAmount / total : 0 }
}

function calculateAnalytics(snapshot, month, now = new Date(), budgetPlan = {}) {
  const transactions = snapshot.transactions || []
  const categories = snapshot.categories || []
  const selected = monthTransactions(transactions, categories, month)
  const expenses = selected.filter(item => item.type === 'expense')
  const facts = summarizeTransactions(selected)
  const monthlyBudget = budgetPlan.monthlyBudget || null
  return {
    month, transactionCount: selected.length, expenseCount: expenses.length, isEmpty: selected.length === 0,
    facts,
    categories: aggregateCategories(expenses, categories),
    trend: buildTrend(transactions, categories, month),
    comparison: buildComparison(transactions, categories, month, now),
    daily: buildDaily(expenses, month, now),
    weekdays: buildWeekdays(expenses),
    budget: monthlyBudget ? calculateBudgetSummary(monthlyBudget.amount, facts.expense, month, now) : null
  }
}

module.exports = { formatPercentage, aggregateCategories, buildTrend, buildComparison, buildDaily, buildWeekdays, calculateAnalytics }
