const { ERROR_CODES } = require('../constants/errors')
const { AppError } = require('../utils/app-error')

function createCategoryRepository(rootStore) {
  return {
    getAll(options = {}) {
      const categories = rootStore.read().data.categories
      return options.includeArchived ? categories : categories.filter(item => !item.isArchived)
    },
    getById(id) {
      return rootStore.read().data.categories.find(item => item.id === id) || null
    },
    getByType(type) {
      return this.getAll().filter(item => item.type === type).sort((a, b) => a.sortOrder - b.sortOrder)
    },
    create(category) {
      rootStore.updateData(data => ({ ...data, categories: [...data.categories, category] }))
      return category
    },
    createMany(categories) {
      rootStore.updateData(data => ({ ...data, categories: [...data.categories, ...categories] }))
      return categories
    },
    update(id, category) {
      let found = false
      rootStore.updateData(data => ({
        ...data,
        categories: data.categories.map(item => {
          if (item.id !== id) return item
          found = true
          return category
        })
      }))
      if (!found) throw new AppError(ERROR_CODES.CATEGORY_NOT_FOUND, '分类不存在', { id })
      return category
    },
    remove(id) {
      let removed = null
      rootStore.updateData(data => ({
        ...data,
        categories: data.categories.filter(item => {
          if (item.id === id) removed = item
          return item.id !== id
        })
      }))
      if (!removed) throw new AppError(ERROR_CODES.CATEGORY_NOT_FOUND, '分类不存在', { id })
      return removed
    },
    reorder(type, orderedIds) {
      const positions = orderedIds.reduce((map, id, index) => { map[id] = index; return map }, Object.create(null))
      rootStore.updateData(data => ({
        ...data,
        categories: data.categories.map(item => item.type === type && positions[item.id] !== undefined
          ? { ...item, sortOrder: positions[item.id] }
          : item)
      }))
      return this.getByType(type)
    }
  }
}

module.exports = { createCategoryRepository }
