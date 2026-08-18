const { presentTransaction, presentSummary } = require('../../utils/transaction-presenter')
const { getMonthKey } = require('../../utils/date')
const { presentBudgetSummary } = require('../../utils/budget-presenter')

function greetingForHour(hour) {
  if (hour < 11) return '早上好'
  if (hour < 18) return '下午好'
  return '晚上好'
}

function reviewNotice(review) {
  if (!review) return null
  const year = review.endDate.slice(0, 4)
  const month = Number(review.endDate.slice(5, 7))
  const titles = { THREE_DAY: '三天又留下了一点痕迹', MONTHLY: `${month}月已经留在岛上`, HALF_YEAR: '这半年，岛走了很远', YEARLY: `${year}，已经成为一座岛` }
  return { ...review, noticeTitle: titles[review.type] || '生活又留下了一页' }
}

Page({
  data: {
    greeting: '',
    monthExpense: '¥0.00',
    todayExpense: '¥0.00',
    todayIncome: '¥0.00',
    recent: [],
    hasTransactions: false,
    hasBudget: false,
    budgetMainLabel: '', budgetRemaining: '', budgetSpent: '', budgetTotal: '', budgetProgressWidth: 0, budgetPace: '',
    islandPreview: null, islandArtwork: null, unreadReview: null, islandPreviewCopy: '你留下的日子，会慢慢在这里有了模样。'
    ,showReminderHint: false
  },

  onShow() { if (!this.unsubscribeIsland) this.unsubscribeIsland = getApp().services.islandDailyEvolutionService.subscribe(() => this.loadData()); this.loadData() },
  onHide() { if (this.unsubscribeIsland) this.unsubscribeIsland(); this.unsubscribeIsland = null },
  onUnload() { if (this.unsubscribeIsland) this.unsubscribeIsland() },

  loadData() {
    try {
      const now = new Date()
      const snapshot = getApp().services.transactionService.getHomeSnapshot(now, 4)
      const daily = presentSummary(snapshot.daily)
      const monthly = presentSummary(snapshot.monthly)
      const budgetSnapshot = getApp().services.budgetService.getSummary(getMonthKey(now), now)
      const budget = presentBudgetSummary(budgetSnapshot.summary)
      const island = getApp().services.islandDailyEvolutionService.ensureCurrent(now)
      const unreadReview = reviewNotice(getApp().services.reviewService.getUnread()[0] || null)
      this.setData({
        greeting: greetingForHour(now.getHours()),
        monthExpense: monthly.expenseLabel,
        todayExpense: daily.expenseLabel,
        todayIncome: daily.incomeLabel,
        recent: snapshot.recent.map(presentTransaction),
        hasTransactions: snapshot.recent.length > 0,
        hasBudget: Boolean(budget),
        budgetMainLabel: budget && budget.remainingAmount >= 0 ? '本月还能花' : '本月比计划多支出',
        budgetRemaining: budget ? (budget.remainingAmount >= 0 ? budget.remainingLabel : budget.overLabel) : '',
        budgetSpent: budget ? budget.spentLabel : '', budgetTotal: budget ? budget.budgetLabel : '',
        budgetProgressWidth: budget ? budget.progressWidth : 0, budgetPace: budget ? budget.paceLabel : '',
        islandPreview: island.preview, islandArtwork: island.artworkSelection, unreadReview, islandPreviewCopy: island.traces[0] || '你留下的日子，会慢慢在这里有了模样。',
        showReminderHint: getApp().services.reminderService.consume(now)
      })
    } catch (error) {
      console.error('首页数据加载失败', error)
      wx.showToast({ title: '数据没有加载出来', icon: 'none' })
    }
  },

  addTransaction() { wx.navigateTo({ url: '/pages/addTransaction/index' }) },
  openTransaction(event) { wx.navigateTo({ url: `/pages/transactionDetail/index?id=${event.detail.id}` }) },
  openBills() { wx.switchTab({ url: '/pages/bills/index' }) },
  openBudget() { wx.navigateTo({ url: '/pages/budget/index' }) },
  openIsland() { wx.switchTab({ url: '/pages/island/index' }) },
  openReview() { if (this.data.unreadReview) wx.navigateTo({ url: `/pages/reviewDetail/index?id=${this.data.unreadReview.id}` }) }
})

module.exports = { reviewNotice }
