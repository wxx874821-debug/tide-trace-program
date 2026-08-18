const { presentSummary, presentDateGroup } = require('../../utils/transaction-presenter')
const { getMonthKey, getMonthLabel, shiftMonth } = require('../../utils/date')

Page({
  data: {
    selectedMonth: null,
    monthPickerValue: '', maxMonthDate: '',
    monthLabel: '',
    canGoNext: false,
    keyword: '',
    typeFilter: '',
    categoryIndex: 0,
    categoryOptions: [{ id: '', name: '全部分类' }],
    summary: { expenseLabel: '¥0.00', incomeLabel: '¥0.00', balanceLabel: '¥0.00' },
    groups: [],
    hasTransactions: false,
    isFilteredEmpty: false
  },

  onLoad() {
    const now = new Date()
    this.setData({ selectedMonth: new Date(now.getFullYear(), now.getMonth(), 1).getTime(), monthPickerValue: `${getMonthKey(now)}-01`, maxMonthDate: `${getMonthKey(now)}-01` })
  },
  onShow() { this.loadFiltersAndData() },
  onUnload() { if (this.searchTimer) clearTimeout(this.searchTimer) },

  loadFiltersAndData() {
    try {
      const categories = getApp().services.categoryService.getAll()
      const selectedId = this.data.categoryOptions[this.data.categoryIndex]
        ? this.data.categoryOptions[this.data.categoryIndex].id : ''
      const categoryOptions = [{ id: '', name: '全部分类' }, ...categories]
      const categoryIndex = Math.max(0, categoryOptions.findIndex(item => item.id === selectedId))
      this.setData({ categoryOptions, categoryIndex })
      this.loadData()
    } catch (error) { this.handleError(error) }
  },

  loadData() {
    try {
      const month = new Date(this.data.selectedMonth)
      const category = this.data.categoryOptions[this.data.categoryIndex]
      const options = {
        type: this.data.typeFilter || undefined,
        categoryIds: category && category.id ? [category.id] : undefined,
        keyword: this.data.keyword
      }
      const ledger = getApp().services.transactionService.getLedger(month, options)
      const now = new Date()
      const isCurrentMonth = month.getFullYear() === now.getFullYear() && month.getMonth() === now.getMonth()
      this.setData({
        monthLabel: getMonthLabel(getMonthKey(month)), monthPickerValue: `${getMonthKey(month)}-01`,
        canGoNext: !isCurrentMonth,
        summary: presentSummary(ledger.summary),
        groups: ledger.groups.map(group => presentDateGroup(group, now)),
        hasTransactions: ledger.total > 0,
        isFilteredEmpty: ledger.total === 0 && ledger.monthTotal > 0
      })
    } catch (error) { this.handleError(error) }
  },

  changeMonth(event) {
    const direction = Number(event.currentTarget.dataset.direction)
    if (direction > 0 && !this.data.canGoNext) return
    const month = shiftMonth(getMonthKey(new Date(this.data.selectedMonth)), direction)
    this.setData({ selectedMonth: new Date(`${month}-01T12:00:00`).getTime() })
    this.loadData()
  },
  pickMonth(event) {
    const month = event.detail.value.slice(0, 7)
    this.setData({ selectedMonth: new Date(`${month}-01T12:00:00`).getTime(), monthPickerValue: `${month}-01` })
    this.loadData()
  },
  handleSearch(event) {
    this.setData({ keyword: event.detail.value })
    if (this.searchTimer) clearTimeout(this.searchTimer)
    this.searchTimer = setTimeout(() => this.loadData(), 250)
  },
  clearSearch() { this.setData({ keyword: '' }); this.loadData() },
  setTypeFilter(event) { this.setData({ typeFilter: event.currentTarget.dataset.type }); this.loadData() },
  setCategoryFilter(event) { this.setData({ categoryIndex: Number(event.detail.value) }); this.loadData() },
  addTransaction() { wx.navigateTo({ url: '/pages/addTransaction/index' }) },
  openTransaction(event) { wx.navigateTo({ url: `/pages/transactionDetail/index?id=${event.detail.id}` }) },
  handleError(error) { console.error('账单加载失败', error); wx.showToast({ title: '账单没有加载出来', icon: 'none' }) }
})
