const { BUDGET_STATUSES, PACE_STATUSES } = require('../constants/budget')
const { formatMoney } = require('../utils/money')

function parseMonth(month) {
  const parts = String(month).split('-').map(Number)
  return new Date(parts[0], parts[1] - 1, 1)
}

function daysInMonth(month) {
  const date = parseMonth(month)
  return new Date(date.getFullYear(), date.getMonth() + 1, 0).getDate()
}

function getMonthTiming(month, now = new Date()) {
  const target = parseMonth(month)
  const current = new Date(now.getFullYear(), now.getMonth(), 1)
  const comparison = target.getTime() - current.getTime()
  const totalDays = daysInMonth(month)
  if (comparison < 0) return { period: 'past', totalDays, elapsedDays: totalDays, daysRemaining: 0, timeProgress: 1 }
  if (comparison > 0) return { period: 'future', totalDays, elapsedDays: 0, daysRemaining: totalDays, timeProgress: 0 }
  const elapsedDays = Math.min(now.getDate(), totalDays)
  return { period: 'current', totalDays, elapsedDays, daysRemaining: totalDays - elapsedDays + 1, timeProgress: elapsedDays / totalDays }
}

function calculateSpendingPace(spentAmount, budgetAmount, timing) {
  if (budgetAmount <= 0) return { pace: PACE_STATUSES.BALANCED, budgetExecutionRate: 0, timeProgress: timing.timeProgress }
  const budgetExecutionRate = spentAmount / budgetAmount
  if (budgetExecutionRate > 1) return { pace: PACE_STATUSES.OVER, budgetExecutionRate, timeProgress: timing.timeProgress }
  if (timing.period !== 'current') return { pace: PACE_STATUSES.BALANCED, budgetExecutionRate, timeProgress: timing.timeProgress }
  const difference = budgetExecutionRate - timing.timeProgress
  const pace = difference > 0.15 ? PACE_STATUSES.FAST : difference < -0.15 ? PACE_STATUSES.COMFORTABLE : PACE_STATUSES.BALANCED
  return { pace, budgetExecutionRate, timeProgress: timing.timeProgress }
}

function calculateBudgetSummary(budgetAmount, spentAmount, month, now = new Date()) {
  const remainingAmount = budgetAmount - spentAmount
  const progress = budgetAmount > 0 ? spentAmount / budgetAmount : 0
  const timing = getMonthTiming(month, now)
  const paceData = calculateSpendingPace(spentAmount, budgetAmount, timing)
  const status = progress > 1
    ? BUDGET_STATUSES.EXCEEDED
    : progress >= 0.7 || paceData.pace === PACE_STATUSES.FAST
      ? BUDGET_STATUSES.ATTENTION
      : BUDGET_STATUSES.HEALTHY
  const dailyAvailable = timing.period === 'current' && remainingAmount > 0 && timing.daysRemaining > 0
    ? Math.floor(remainingAmount / timing.daysRemaining) : null
  return { budgetAmount, spentAmount, remainingAmount, progress, status, dailyAvailable, ...timing, ...paceData }
}

function buildBudgetInsights(summary, categorySummaries = []) {
  const insights = []
  if (summary.period === 'future') insights.push('这个月还没开始，预算已经准备好了。')
  else if (summary.period === 'past') insights.push(summary.remainingAmount >= 0
    ? `最终比预算少支出 ${formatMoney(summary.remainingAmount)}。` : `最终比预算多支出 ${formatMoney(Math.abs(summary.remainingAmount))}。`)
  else if (summary.pace === PACE_STATUSES.FAST) insights.push('目前的消费节奏稍快，接下来的安排可以多留意一点。')
  else if (summary.pace === PACE_STATUSES.COMFORTABLE) insights.push('目前的消费节奏较宽松。')
  else if (summary.pace === PACE_STATUSES.OVER) insights.push('本月支出已经超过原先的安排。')
  else insights.push('这个月的消费节奏比较平稳。')
  const nearLimit = categorySummaries.find(item => item.progress >= 0.8)
  if (nearLimit) insights.push(`${nearLimit.category.name}预算已使用 ${Math.round(nearLimit.progress * 100)}%。`)
  return insights.slice(0, 2)
}

module.exports = { parseMonth, daysInMonth, getMonthTiming, calculateSpendingPace, calculateBudgetSummary, buildBudgetInsights }
