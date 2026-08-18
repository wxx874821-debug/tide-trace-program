const { CURRENT_SCHEMA_VERSION } = require('../constants/storage')
const { ERROR_CODES } = require('../constants/errors')
const { AppError } = require('../utils/app-error')
const { defaultIconKeyForName, normalizeIconKey } = require('../constants/category-icons')

const migrations = Object.freeze({
  0(root) {
    return {
      schemaVersion: 1,
      data: {
        transactions: Array.isArray(root.data && root.data.transactions) ? root.data.transactions : [],
        categories: Array.isArray(root.data && root.data.categories) ? root.data.categories : [],
        metadata: {
          defaultCategoriesInitialized: Boolean(
            root.data && root.data.metadata && root.data.metadata.defaultCategoriesInitialized
          )
        }
      }
    }
  },
  1(root) {
    return {
      ...root,
      schemaVersion: 2,
      data: {
        ...root.data,
        categories: root.data.categories.map(category => ({
          ...category,
          isArchived: Boolean(category.isArchived),
          archivedAt: category.archivedAt || null
        }))
      }
    }
  },
  2(root) {
    return { ...root, schemaVersion: 3, data: { ...root.data, budgets: Array.isArray(root.data.budgets) ? root.data.budgets : [] } }
  },
  3(root) {
    return { ...root, schemaVersion: 4, data: { ...root.data, islandDailyState: null, metadata: { ...root.data.metadata, islandIdentitySeed: root.data.metadata.islandIdentitySeed || null } } }
  },
  4(root) {
    return {
      ...root,
      schemaVersion: 5,
      data: {
        ...root.data,
        categories: root.data.categories.map(category => ({ ...category, iconKey: category.iconKey ? normalizeIconKey(category.iconKey) : defaultIconKeyForName(category.name) })),
        reviews: Array.isArray(root.data.reviews) ? root.data.reviews : [],
        monthlyIslandSnapshots: Array.isArray(root.data.monthlyIslandSnapshots) ? root.data.monthlyIslandSnapshots : [],
        metadata: { ...root.data.metadata, reviewAnchorDate: root.data.metadata.reviewAnchorDate || null, lastReviewCatchUpAt: root.data.metadata.lastReviewCatchUpAt || null }
      }
    }
  },
  5(root) {
    return { ...root, schemaVersion: 6, data: { ...root.data, reminderPreference: root.data.reminderPreference || null } }
  }
})

function migrateRoot(root, targetVersion = CURRENT_SCHEMA_VERSION) {
  if (!root || !Number.isInteger(root.schemaVersion) || root.schemaVersion < 0) {
    throw new AppError(ERROR_CODES.DATA_CORRUPTED, '无法识别本地数据版本')
  }
  if (root.schemaVersion > targetVersion) {
    throw new AppError(ERROR_CODES.MIGRATION_ERROR, '本地数据版本高于当前应用版本')
  }

  let current = root
  while (current.schemaVersion < targetVersion) {
    const migration = migrations[current.schemaVersion]
    if (!migration) throw new AppError(ERROR_CODES.MIGRATION_ERROR, `缺少版本 ${current.schemaVersion} 的迁移器`)
    try {
      current = migration(current)
    } catch (cause) {
      if (cause instanceof AppError) throw cause
      throw new AppError(ERROR_CODES.MIGRATION_ERROR, '本地数据迁移失败', { cause })
    }
  }
  return current
}

module.exports = { migrations, migrateRoot }
