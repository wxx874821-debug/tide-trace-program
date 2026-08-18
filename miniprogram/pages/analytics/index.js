const { getMonthKey, shiftMonth, getMonthLabel } = require('../../utils/date')
const { presentAnalytics } = require('../../utils/analytics-presenter')

Page({
  data: {
    status: 'loading', month: '', monthLabel: '', monthPickerValue: '', maxMonthDate: '', canGoNext: false,
    facts: {}, categories: [], trend: [], insights: [], daily: {}, comparisonLabel: '', hasBudget: false
  },
  onLoad() { const month = getMonthKey(new Date()); this.setData({ month, monthPickerValue: `${month}-01`, maxMonthDate: `${month}-01` }) },
  onShow() { if (this.data.month) this.loadData() },
  loadData() {
    this.setData({ status: 'loading' })
    try {
      const snapshot = getApp().services.analyticsService.getSnapshot(this.data.month, new Date())
      const presented = presentAnalytics(snapshot)
      this.setData({
        status: snapshot.isEmpty ? 'empty' : 'ready', monthLabel: getMonthLabel(this.data.month),
        canGoNext: this.data.month !== getMonthKey(new Date()), monthPickerValue: `${this.data.month}-01`, facts: presented.facts,
        categories: presented.categories, trend: presented.trend, insights: snapshot.insights,
        daily: presented.daily, comparisonLabel: presented.comparisonLabel, hasBudget: Boolean(snapshot.budget)
      })
    } catch (error) {
      console.error('分析页加载失败', error)
      this.setData({ status: 'error', monthLabel: getMonthLabel(this.data.month) })
    }
  },
  pickMonth(event) { this.setData({ month: event.detail.value.slice(0, 7) }); this.loadData() },
  changeMonth(event) {
    const direction = Number(event.currentTarget.dataset.direction)
    if (direction > 0 && !this.data.canGoNext) return
    this.setData({ month: shiftMonth(this.data.month, direction) })
    this.loadData()
  },
  addTransaction() { wx.navigateTo({ url: '/pages/addTransaction/index' }) },
  retry() { this.loadData() }
})
