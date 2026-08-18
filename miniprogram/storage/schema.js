const { CURRENT_SCHEMA_VERSION } = require('../constants/storage')

function createEmptyRoot() {
  return {
    schemaVersion: CURRENT_SCHEMA_VERSION,
    data: {
      transactions: [],
      categories: [],
      budgets: [],
      reviews: [],
      monthlyIslandSnapshots: [],
      reminderPreference: null,
      islandDailyState: null,
      metadata: { defaultCategoriesInitialized: false, islandIdentitySeed: null, reviewAnchorDate: null, lastReviewCatchUpAt: null }
    }
  }
}

function isValidRoot(root) {
  return Boolean(
    root &&
    Number.isInteger(root.schemaVersion) &&
    root.schemaVersion >= 0 &&
    root.data &&
    typeof root.data === 'object' &&
    Array.isArray(root.data.transactions) &&
    Array.isArray(root.data.categories) &&
    Array.isArray(root.data.budgets) &&
    Array.isArray(root.data.reviews) &&
    Array.isArray(root.data.monthlyIslandSnapshots) &&
    (root.data.reminderPreference === null || typeof root.data.reminderPreference === 'object') &&
    (root.data.islandDailyState === null || (root.data.islandDailyState && typeof root.data.islandDailyState === 'object')) &&
    root.data.categories.every(category =>
      category && typeof category.isArchived === 'boolean' &&
      typeof category.iconKey === 'string' &&
      (category.archivedAt === null || typeof category.archivedAt === 'string')
    ) &&
    root.data.metadata &&
    typeof root.data.metadata.defaultCategoriesInitialized === 'boolean' &&
    (root.data.metadata.islandIdentitySeed === null || typeof root.data.metadata.islandIdentitySeed === 'string')
  )
}

module.exports = { createEmptyRoot, isValidRoot }
