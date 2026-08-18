const { DEFAULT_CATEGORY_DEFINITIONS } = require('../constants/categories')
const { ERROR_CODES } = require('../constants/errors')
const { AppError } = require('../utils/app-error')
const { createCategory } = require('../models/category')
const { CATEGORY_ICON_OPTIONS, decorateCategoryIcon, normalizeIconKey } = require('../constants/category-icons')

function createCategoryService(repository, rootStore, dependencies = {}) {
  const now = dependencies.now || (() => new Date())

  function assertUniqueName(name, type, exceptId) {
    const normalized = name.trim().toLocaleLowerCase()
    const duplicate = repository.getAll({ includeArchived: true }).find(item =>
      item.id !== exceptId && item.type === type && item.name.trim().toLocaleLowerCase() === normalized
    )
    if (duplicate) throw new AppError(ERROR_CODES.DUPLICATE_CATEGORY_NAME, '同类型下已存在这个分类名称')
  }

  function getRequired(id) {
    const category = repository.getById(id)
    if (!category) throw new AppError(ERROR_CODES.CATEGORY_NOT_FOUND, '分类不存在', { id })
    return category
  }

  return {
    initializeDefaults() {
      const root = rootStore.read()
      if (root.data.metadata.defaultCategoriesInitialized) return repository.getAll()
      const categories = DEFAULT_CATEGORY_DEFINITIONS.map((definition, index) => createCategory(
        { ...definition, isDefault: true, isArchived: false, sortOrder: index }, dependencies
      ))
      rootStore.updateData(data => ({
        ...data,
        categories: [...data.categories, ...categories],
        metadata: { ...data.metadata, defaultCategoriesInitialized: true }
      }))
      return repository.getAll()
    },
    getAll: options => repository.getAll(options).map(decorateCategoryIcon),
    getById: id => decorateCategoryIcon(getRequired(id)),
    getByType: type => repository.getByType(type).map(decorateCategoryIcon),
    getIconOptions: () => CATEGORY_ICON_OPTIONS,
    create(input) {
      assertUniqueName(input.name, input.type)
      const sortOrder = repository.getByType(input.type).length
      return repository.create(createCategory({ ...input, sortOrder, isDefault: false, isArchived: false }, dependencies))
    },
    update(id, changes) {
      const current = getRequired(id)
      const name = changes.name === undefined ? current.name : changes.name
      assertUniqueName(name, current.type, id)
      const allowed = { name, iconKey: changes.iconKey === undefined ? current.iconKey : normalizeIconKey(changes.iconKey) }
      return repository.update(id, createCategory({ ...current, ...allowed, id, updatedAt: undefined }, dependencies))
    },
    archive(id) {
      const current = getRequired(id)
      if (current.isArchived) return current
      const archived = { ...current, isArchived: true, archivedAt: now().toISOString(), updatedAt: now().toISOString() }
      repository.update(id, archived)
      this.normalizeOrder(current.type)
      return archived
    },
    move(id, direction) {
      const current = getRequired(id)
      if (current.isArchived) throw new AppError(ERROR_CODES.INVALID_CATEGORY, '已归档分类不能排序')
      const categories = repository.getByType(current.type)
      const index = categories.findIndex(item => item.id === id)
      const target = direction === 'up' ? index - 1 : index + 1
      if (index < 0 || target < 0 || target >= categories.length) return categories
      const ordered = categories.slice()
      const temporary = ordered[index]
      ordered[index] = ordered[target]
      ordered[target] = temporary
      return repository.reorder(current.type, ordered.map(item => item.id))
    },
    normalizeOrder(type) {
      const categories = repository.getByType(type)
      return repository.reorder(type, categories.map(item => item.id))
    }
  }
}

module.exports = { createCategoryService }
