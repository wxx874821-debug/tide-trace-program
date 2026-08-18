const { BUDGET_TYPES } = require('../../constants/budget')
const { yuanToCents, centsToYuan } = require('../../utils/money')
const { getMonthKey, getMonthLabel, shiftMonth } = require('../../utils/date')
const { presentBudgetSummary, presentCategoryBudget } = require('../../utils/budget-presenter')

Page({
  data: {
    month: '', monthLabel: '', monthPickerValue: '', minMonthDate: '', maxMonthDate: '', canGoNext: true, hasMonthlyBudget: false, monthlyBudgetId: '', monthlyAmountInput: '',
    summary: null, categorySummaries: [], insights: [], categories: [], categoryIndex: 0, categoryAmountInput: '',
    previousAvailable: false, categoryTotalHint: '', isSaving: false
  },
  onLoad() { const current = getMonthKey(new Date()); this.setData({ month: current, monthPickerValue: `${current}-01`, minMonthDate: '2000-01-01', maxMonthDate: `${shiftMonth(current, 24)}-01` }); this.loadData() },
  onShow() { if (this.data.month) this.loadData() },
  loadData() {
    try {
      const services = getApp().services
      const snapshot = services.budgetService.getSummary(this.data.month, new Date())
      const categories = services.categoryService.getAll()
      const previous = new Date(`${this.data.month}-01T12:00:00`); previous.setMonth(previous.getMonth() - 1)
      const previousAvailable = services.budgetService.getByMonth(getMonthKey(previous)).length > 0 && services.budgetService.getByMonth(this.data.month).length === 0
      const categoryBudgetTotal = snapshot.categorySummaries.reduce((sum, item) => sum + item.budgetAmount, 0)
      this.setData({
        monthLabel: getMonthLabel(this.data.month), monthPickerValue: `${this.data.month}-01`, categories,
        hasMonthlyBudget: Boolean(snapshot.monthlyBudget), monthlyBudgetId: snapshot.monthlyBudget ? snapshot.monthlyBudget.id : '',
        monthlyAmountInput: snapshot.monthlyBudget ? centsToYuan(snapshot.monthlyBudget.amount) : '',
        summary: snapshot.summary ? {
          ...presentBudgetSummary(snapshot.summary),
          mainLabel: snapshot.summary.remainingAmount >= 0 ? '还可以安排' : '比计划多支出',
          mainAmountLabel: snapshot.summary.remainingAmount >= 0
            ? presentBudgetSummary(snapshot.summary).remainingLabel
            : presentBudgetSummary(snapshot.summary).overLabel
        } : null,
        categorySummaries: snapshot.categorySummaries.map(presentCategoryBudget),
        insights: snapshot.insights, previousAvailable,
        categoryTotalHint: snapshot.monthlyBudget && categoryBudgetTotal > snapshot.monthlyBudget.amount ? '分类预算合计已经超过本月总预算。' : ''
      })
    } catch (error) { this.handleError(error, '预算没有加载出来') }
  },
  changeMonth(event) {
    const month = shiftMonth(this.data.month, Number(event.currentTarget.dataset.direction))
    if (month > this.data.maxMonthDate.slice(0, 7)) return
    this.setData({ month, categoryAmountInput: '' }); this.loadData()
  },
  pickMonth(event) { this.setData({ month: event.detail.value.slice(0, 7), categoryAmountInput: '' }); this.loadData() },
  inputMonthly(event) { this.setData({ monthlyAmountInput: event.detail.value }) },
  saveMonthly() {
    if (this.data.isSaving) return
    try {
      const amount = yuanToCents(this.data.monthlyAmountInput)
      if (!amount) throw new Error('zero')
      const service = getApp().services.budgetService
      this.setData({ isSaving: true })
      if (this.data.monthlyBudgetId) service.update(this.data.monthlyBudgetId, { amount })
      else service.create({ month: this.data.month, type: BUDGET_TYPES.MONTHLY, amount })
      this.setData({ isSaving: false }); this.loadData(); wx.showToast({ title: '预算已保存', icon: 'success' })
    } catch (error) { this.setData({ isSaving: false }); this.handleError(error, '请输入有效预算金额') }
  },
  deleteMonthly() {
    wx.showModal({ title: '删除月总预算？', content: '分类预算会保留，已有账单不受影响。', confirmText: '删除', success: result => {
      if (!result.confirm) return
      try { getApp().services.budgetService.remove(this.data.monthlyBudgetId); this.loadData() }
      catch (error) { this.handleError(error, '没有删除成功') }
    } })
  },
  selectCategory(event) { this.setData({ categoryIndex: Number(event.detail.value) }) },
  inputCategoryAmount(event) { this.setData({ categoryAmountInput: event.detail.value }) },
  saveCategoryBudget() {
    try {
      const category = this.data.categories[this.data.categoryIndex]
      const amount = yuanToCents(this.data.categoryAmountInput)
      if (!category || !amount) throw new Error('invalid')
      getApp().services.budgetService.create({ month: this.data.month, type: BUDGET_TYPES.CATEGORY, categoryId: category.id, amount })
      this.setData({ categoryAmountInput: '' }); this.loadData()
    } catch (error) { this.handleError(error, error.code === 'BUDGET_ALREADY_EXISTS' ? '这个分类已经设置预算' : '分类预算没有保存') }
  },
  editCategoryBudget(event) {
    const item = this.data.categorySummaries[event.currentTarget.dataset.index]
    wx.showModal({ title: `${item.category.name}预算`, editable: true, placeholderText: '输入新预算金额', content: centsToYuan(item.budgetAmount), success: result => {
      if (!result.confirm) return
      try { getApp().services.budgetService.update(item.budget.id, { amount: yuanToCents(result.content) }); this.loadData() }
      catch (error) { this.handleError(error, '预算没有修改成功') }
    } })
  },
  deleteCategoryBudget(event) {
    const item = this.data.categorySummaries[event.currentTarget.dataset.index]
    wx.showModal({ title: `删除${item.category.name}预算？`, success: result => { if (result.confirm) { getApp().services.budgetService.remove(item.budget.id); this.loadData() } } })
  },
  copyPrevious() {
    wx.showModal({ title: '沿用上月预算？', content: '总预算和分类预算会复制为本月的独立计划。', success: result => {
      if (!result.confirm) return
      try { getApp().services.budgetService.copyPreviousMonth(this.data.month); this.loadData() }
      catch (error) { this.handleError(error, '没有找到可沿用的预算') }
    } })
  },
  handleError(error, message) { console.error(message, error); wx.showToast({ title: message, icon: 'none' }) }
})
