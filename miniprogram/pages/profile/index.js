Page({
  data: {},
  openCategoryManager() { wx.navigateTo({ url: '/pages/categoryManager/index' }) },
  openBudget() { wx.navigateTo({ url: '/pages/budget/index' }) },
  openReviews() { wx.navigateTo({ url: '/pages/reviews/index' }) }
  ,openFeedback() { wx.navigateTo({ url: '/pages/feedback/index' }) }
  ,openReminder() { wx.navigateTo({ url: '/pages/reminder/index' }) }
})
