Page({
  data: {
    type: 'expense', categories: [], editingId: '', name: '', iconKey: 'sparkles', iconOptions: [], isSaving: false
  },
  onShow() { this.setData({ iconOptions: getApp().services.categoryService.getIconOptions() }); this.loadCategories() },
  changeType(event) { this.setData({ type: event.currentTarget.dataset.type, editingId: '', name: '', iconKey: 'sparkles' }); this.loadCategories() },
  loadCategories() {
    try { this.setData({ categories: getApp().services.categoryService.getByType(this.data.type) }) }
    catch (error) { this.handleError(error, '分类没有加载出来') }
  },
  inputName(event) { this.setData({ name: event.detail.value.slice(0, 12) }) },
  selectIcon(event) { this.setData({ iconKey: event.currentTarget.dataset.key }) },
  startEdit(event) {
    const category = getApp().services.categoryService.getById(event.currentTarget.dataset.id)
    this.setData({ editingId: category.id, name: category.name, iconKey: category.iconKey })
  },
  cancelEdit() { this.setData({ editingId: '', name: '', iconKey: 'sparkles' }) },
  saveCategory() {
    if (this.data.isSaving) return
    if (!this.data.name.trim()) return wx.showToast({ title: '请输入分类名称', icon: 'none' })
    this.setData({ isSaving: true })
    try {
      const service = getApp().services.categoryService
      const input = { name: this.data.name, iconKey: this.data.iconKey, type: this.data.type }
      if (this.data.editingId) service.update(this.data.editingId, input)
      else service.create(input)
      this.setData({ editingId: '', name: '', iconKey: 'sparkles', isSaving: false })
      this.loadCategories()
      wx.showToast({ title: '已保存', icon: 'success' })
    } catch (error) {
      this.setData({ isSaving: false })
      this.handleError(error, error.code === 'DUPLICATE_CATEGORY_NAME' ? '这个分类已经存在' : '没有保存成功')
    }
  },
  moveCategory(event) {
    try { getApp().services.categoryService.move(event.currentTarget.dataset.id, event.currentTarget.dataset.direction); this.loadCategories() }
    catch (error) { this.handleError(error, '排序没有保存成功') }
  },
  archiveCategory(event) {
    const id = event.currentTarget.dataset.id
    wx.showModal({ title: '归档这个分类？', content: '历史账单仍会保留，新记账中不再显示。', confirmText: '归档', success: result => {
      if (!result.confirm) return
      try { getApp().services.categoryService.archive(id); this.cancelEdit(); this.loadCategories() }
      catch (error) { this.handleError(error, '没有归档成功') }
    } })
  },
  handleError(error, message) { console.error(message, error); wx.showToast({ title: message, icon: 'none' }) }
})
