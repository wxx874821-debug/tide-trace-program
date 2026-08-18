const { calculateAnalytics } = require('./analytics-calculator')
const { buildInsights } = require('./insight-engine')

function createAnalyticsService(transactionService, budgetService) {
  return {
    getSnapshot(month, now = new Date()) {
      const metrics = calculateAnalytics(transactionService.getDomainSnapshot(), month, now, budgetService.getPlan(month))
      return { ...metrics, insights: buildInsights(metrics) }
    }
  }
}

module.exports = { createAnalyticsService }
