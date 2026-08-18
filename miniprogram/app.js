const { initializeApp } = require('./services/app-initialization-service')
const { APP_VERSION } = require('./constants/release')

App({
  globalData: {
    appName: '汐迹',
    appVersion: APP_VERSION,
    ready: false,
    initializationError: null
  },

  onLaunch() {
    try {
      this.services = initializeApp()
      this.services.islandDailyEvolutionService.handleAppShow()
      this.globalData.ready = true
      this.scheduleReviewCatchUp()
    } catch (error) {
      this.globalData.initializationError = error
      console.error('汐迹初始化失败', error)
    }
  },
  onShow() { if (this.services) { this.services.islandDailyEvolutionService.handleAppShow(); this.scheduleReviewCatchUp() } },
  onHide() { if (this.services) this.services.islandDailyEvolutionService.handleAppHide() }
  ,scheduleReviewCatchUp() {
    if (this.reviewCatchUpTimer || !this.services) return
    this.reviewCatchUpTimer = setTimeout(() => {
      this.reviewCatchUpTimer = null
      try { this.services.reviewCatchUpService.catchUp() } catch (error) { console.error('生活回顾补全失败', error) }
    }, 300)
  }
})
