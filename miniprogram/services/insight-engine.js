function createInsight(id, type, priority, title, body, evidence) { return { id, type, priority, title, body, evidence } }

function buildInsights(metrics) {
  const insights = []
  if (metrics.budget) {
    const body = metrics.budget.remainingAmount >= 0
      ? `本月预算还可安排 ¥${(metrics.budget.remainingAmount / 100).toFixed(2)}。`
      : `本月支出比预算多 ¥${(Math.abs(metrics.budget.remainingAmount) / 100).toFixed(2)}。`
    insights.push(createInsight('budget-pace', 'budget', 90, '预算进度', body, { budgetAmount: metrics.budget.budgetAmount, spentAmount: metrics.budget.spentAmount }))
  }
  if (metrics.transactionCount >= 10 && metrics.comparison.hasPreviousRecord) {
    const delta = Math.abs(metrics.comparison.ratio)
    const direction = metrics.comparison.difference >= 0 ? '多' : '少'
    insights.push(createInsight('month-comparison', 'trend', 80, metrics.comparison.isSamePeriod ? '同期变化' : '环比变化', `支出比上月${direction} ${Math.round(delta * 100)}%。`, { current: metrics.comparison.currentAmount, previous: metrics.comparison.previousAmount }))
  }
  if (metrics.transactionCount >= 5 && metrics.categories.length) {
    const top = metrics.categories[0]
    insights.push(createInsight('top-category', 'category', 70, '主要去向', `${top.category.name}是本月支出最多的分类，占 ${Math.round(top.ratio * 100)}%。`, { categoryId: top.category.id, amount: top.amount, ratio: top.ratio }))
  }
  if (metrics.transactionCount >= 10 && metrics.weekdays.highest && metrics.weekdays.highest.amount > 0) {
    insights.push(createInsight('weekday-pattern', 'weekday', 50, '一周分布', `${metrics.weekdays.highest.label}的支出相对集中。`, { day: metrics.weekdays.highest.day, amount: metrics.weekdays.highest.amount }))
  }
  return insights.sort((a, b) => b.priority - a.priority).slice(0, 3)
}

module.exports = { buildInsights }
