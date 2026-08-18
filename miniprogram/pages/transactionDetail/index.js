const { presentDetail } = require('../../utils/transaction-presenter')

Page({
  data: { transactionId: '', transaction: null, exists: false },

  onLoad(options) { this.setData({ transactionId: options.id || '' }) },
  onShow() { if (this.data.transactionId) this.loadTransaction() },

  loadTransaction() {
    try {
      const services = getApp().services
      const raw = services.transactionService.getById(this.data.transactionId)
      let category
      try { category = services.categoryService.getById(raw.categoryId) }
      catch (error) { category = { id: raw.categoryId, name: '已删除分类', icon: '记' } }
      this.setData({ transaction: presentDetail({ ...raw, category }), exists: true })
    } catch (error) {
      console.error('详情加载失败', error)
      this.setData({ exists: false, transaction: null })
      wx.showToast({ title: '这笔记录已经不存在了', icon: 'none' })
    }
  },

  editTransaction() { wx.navigateTo({ url: `/pages/addTransaction/index?id=${this.data.transactionId}` }) },

  deleteTransaction() {
    wx.showModal({
      title: '删除这笔记录？',
      content: '删除后无法恢复。',
      confirmText: '删除',
      confirmColor: '#9A5E4C',
      success: result => {
        if (!result.confirm) return
        try {
          getApp().services.transactionService.remove(this.data.transactionId)
          wx.showToast({ title: '已删除', icon: 'success', duration: 800 })
          setTimeout(() => wx.switchTab({ url: '/pages/bills/index' }), 450)
        } catch (error) {
          console.error('删除记录失败', error)
          wx.showToast({ title: '没有删除成功', icon: 'none' })
        }
      }
    })
  }
})
