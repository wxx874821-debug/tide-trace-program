const { createId } = require('../utils/id')
const { TRANSACTION_TYPE_VALUES } = require('../constants/transaction')
const { CATEGORY_NAME_MAX_LENGTH } = require('../constants/category')
const { normalizeIconKey } = require('../constants/category-icons')

function createCategory(input, dependencies = {}) {
  if (!input || typeof input.name !== 'string' || !input.name.trim() || input.name.trim().length > CATEGORY_NAME_MAX_LENGTH) {
    throw new TypeError(`分类名称必须为 1～${CATEGORY_NAME_MAX_LENGTH} 个字符`)
  }
  if (!TRANSACTION_TYPE_VALUES.includes(input.type) || input.type === 'transfer') throw new TypeError('分类类型无效')
  const now = dependencies.now || (() => new Date())
  const idFactory = dependencies.idFactory || createId
  const timestamp = now().toISOString()
  return {
    id: input.id || idFactory('cat'),
    name: input.name.trim(),
    icon: typeof input.icon === 'string' ? input.icon : '',
    iconKey: normalizeIconKey(input.iconKey),
    type: input.type,
    isDefault: Boolean(input.isDefault),
    isArchived: Boolean(input.isArchived),
    archivedAt: input.archivedAt || null,
    sortOrder: Number.isInteger(input.sortOrder) ? input.sortOrder : 0,
    createdAt: input.createdAt || timestamp,
    updatedAt: input.updatedAt || timestamp
  }
}

module.exports = { createCategory }
