const { formatDate, getMonthKey } = require('../utils/date')
function normalizedEntropy(values) {
  const positive = values.filter(value => value > 0), total = positive.reduce((sum, value) => sum + value, 0)
  if (positive.length < 2 || !total) return 0
  return Math.min(1, -positive.reduce((sum, value) => { const p = value / total; return sum + p * Math.log(p) }, 0) / Math.log(positive.length))
}
function coefficientStability(values) {
  const positive = values.filter(value => value > 0)
  if (positive.length < 2) return .5
  const mean = positive.reduce((sum, value) => sum + value, 0) / positive.length
  const deviation = Math.sqrt(positive.reduce((sum, value) => sum + Math.pow(value - mean, 2), 0) / positive.length)
  return Math.max(0, Math.min(1, 1 - deviation / mean))
}

function calculateLifeSignals(snapshot, now = new Date(), budgets = []) {
  const transactions = (snapshot.transactions || []).filter(item => new Date(item.date) <= now)
  const categories = snapshot.categories || []
  const categoryMap = categories.reduce((map, item) => { map[item.id] = item; return map }, Object.create(null))
  const days = [...new Set(transactions.map(item => formatDate(item.date)))].sort()
  const weeks = new Set(transactions.map(item => { const date = new Date(item.date); const first = new Date(date.getFullYear(), 0, 1); return `${date.getFullYear()}-${Math.floor((date - first) / 604800000)}` })).size
  const months = [...new Set(transactions.map(item => getMonthKey(item.date)))].sort()
  const firstTime = transactions.length ? Math.min(...transactions.map(item => new Date(item.date).getTime())) : now.getTime()
  const historyDepth = transactions.length ? Math.floor((now.getTime() - firstTime) / 86400000) + 1 : 0
  const recentCutoff = new Date(now.getFullYear(), now.getMonth(), now.getDate() - 89).getTime()
  const counts = Object.create(null), recentCounts = Object.create(null), monthCounts = Object.create(null), monthExpenseAmounts = Object.create(null), weekdays = Array(7).fill(0)
  transactions.forEach(item => {
    counts[item.categoryId] = (counts[item.categoryId] || 0) + 1
    if (new Date(item.date).getTime() >= recentCutoff) recentCounts[item.categoryId] = (recentCounts[item.categoryId] || 0) + 1
    const month = getMonthKey(item.date); monthCounts[month] = (monthCounts[month] || 0) + 1
    if (item.type === 'expense') monthExpenseAmounts[month] = (monthExpenseAmounts[month] || 0) + item.amount
    weekdays[new Date(item.date).getDay()] += 1
  })
  const total = transactions.length || 1
  const categoryPresence = Object.keys(counts).reduce((result, id) => { result[(categoryMap[id] || {}).name || '未知分类'] = counts[id] / total; return result }, {})
  const recentTotal = Object.values(recentCounts).reduce((sum, value) => sum + value, 0) || 1
  const recentChange = Object.keys(recentCounts).reduce((sum, id) => sum + Math.abs(recentCounts[id] / recentTotal - (counts[id] || 0) / total), 0) / 2
  const recent30 = days.filter(day => new Date(`${day}T12:00:00`) >= new Date(now.getFullYear(), now.getMonth(), now.getDate() - 29)).length
  return {
    historyDepth, activeDays: days.length, activeWeeks: weeks, activeMonths: months.length,
    recordingContinuity: Math.min(1, recent30 / 30 * .9 + Math.min(months.length / 3, 1) * .1),
    categoryDistribution: categoryPresence, categoryDiversity: normalizedEntropy(Object.values(counts)),
    recordingRhythm: normalizedEntropy(weekdays), weekdayWeekendPattern: (weekdays[0] + weekdays[6]) / total,
    expenseStability: coefficientStability(Object.values(monthExpenseAmounts)), budgetRhythm: Math.min(1, new Set(budgets.map(item => item.month)).size / Math.max(1, months.length)),
    activityVariation: Math.min(1, recentChange), historicalConsistency: Math.min(1, days.length / Math.max(1, historyDepth)),
    longTermCategoryPresence: categoryPresence, recentVsHistoricalChange: Math.min(1, recentChange),
    incomeExpenseStructure: { incomeFrequency: transactions.filter(item => item.type === 'income').length / total, expenseFrequency: transactions.filter(item => item.type === 'expense').length / total }
  }
}
module.exports = { calculateLifeSignals, normalizedEntropy, coefficientStability }
