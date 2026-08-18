const BUDGET_TYPES = Object.freeze({ MONTHLY: 'monthly', CATEGORY: 'category' })
const BUDGET_TYPE_VALUES = Object.freeze(Object.values(BUDGET_TYPES))
const BUDGET_STATUSES = Object.freeze({ HEALTHY: 'healthy', ATTENTION: 'attention', EXCEEDED: 'exceeded' })
const PACE_STATUSES = Object.freeze({ COMFORTABLE: 'comfortable', BALANCED: 'balanced', FAST: 'fast', OVER: 'over' })

module.exports = { BUDGET_TYPES, BUDGET_TYPE_VALUES, BUDGET_STATUSES, PACE_STATUSES }
