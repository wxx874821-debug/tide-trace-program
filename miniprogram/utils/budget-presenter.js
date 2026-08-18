const { formatMoney, formatSignedMoney } = require('./money')

const PACE_LABELS = { comfortable: '较宽松', balanced: '平稳', fast: '稍快', over: '已超出' }

function presentBudgetSummary(summary) {
  if (!summary) return null
  return {
    ...summary,
    budgetLabel: formatMoney(summary.budgetAmount),
    spentLabel: formatMoney(summary.spentAmount),
    remainingLabel: formatSignedMoney(summary.remainingAmount),
    overLabel: summary.remainingAmount < 0 ? formatMoney(Math.abs(summary.remainingAmount)) : '',
    progressPercent: Math.round(summary.progress * 1000) / 10,
    progressWidth: Math.min(100, summary.progress * 100),
    paceLabel: PACE_LABELS[summary.pace],
    dailyAvailableLabel: summary.dailyAvailable === null ? '' : formatMoney(summary.dailyAvailable)
  }
}

function presentCategoryBudget(item) {
  const presented = presentBudgetSummary(item)
  return {
    ...item,
    ...presented,
    id: item.budget.id,
    category: item.category,
    resultLabel: item.remainingAmount >= 0 ? `剩余 ${presented.remainingLabel}` : `超出 ${presented.overLabel}`
  }
}

module.exports = { PACE_LABELS, presentBudgetSummary, presentCategoryBudget }
