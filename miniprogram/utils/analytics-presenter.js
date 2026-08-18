const { formatMoney, formatSignedMoney } = require('./money')
const { formatPercentage } = require('../services/analytics-calculator')

function presentAnalytics(snapshot) {
  const trendMax = Math.max(0, ...snapshot.trend.map(item => item.amount))
  return {
    facts: {
      expenseLabel: formatMoney(snapshot.facts.expense), incomeLabel: formatMoney(snapshot.facts.income), balanceLabel: formatSignedMoney(snapshot.facts.balance),
      budgetRemainingLabel: snapshot.budget ? formatSignedMoney(snapshot.budget.remainingAmount) : ''
    },
    categories: snapshot.categories.map(item => ({ ...item, amountLabel: formatMoney(item.amount), percentageLabel: formatPercentage(item.ratio), barWidth: Math.max(2, Math.round(item.ratio * 100)) })),
    trend: snapshot.trend.map(item => ({ ...item, label: `${Number(item.month.slice(5))}月`, amountLabel: formatMoney(item.amount), barHeight: trendMax ? Math.max(3, Math.round(item.amount / trendMax * 100)) : 0 })),
    daily: { ...snapshot.daily, averageLabel: formatMoney(snapshot.daily.averageAmount), highestLabel: snapshot.daily.highestDay ? formatMoney(snapshot.daily.highestDay.amount) : '—', highestDateLabel: snapshot.daily.highestDay ? `${Number(snapshot.daily.highestDay.date.slice(5, 7))}月${Number(snapshot.daily.highestDay.date.slice(8))}日` : '' },
    comparisonLabel: snapshot.comparison.hasPreviousRecord ? formatPercentage(snapshot.comparison.ratio) : '上月同期暂无支出记录'
  }
}

module.exports = { presentAnalytics }
