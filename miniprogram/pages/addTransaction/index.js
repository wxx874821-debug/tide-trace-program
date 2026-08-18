const { appendAmountKey, displayAmount } = require('../../utils/amount-input')
const { yuanToCents } = require('../../utils/money')
const { formatDate, formatTime, combineLocalDateTime, MIN_TRANSACTION_DATE } = require('../../utils/date')
const { PAYMENT_METHODS } = require('../../constants/payment-methods')

const NOTE_MAX_LENGTH = 100

function hasPositiveAmount(value) {
  try { return yuanToCents(value) > 0 } catch (error) { return false }
}

Page({
  data: {
    transactionId: '',
    isEditing: false,
    type: 'expense',
    amountInput: '0',
    amountDisplay: '¥0.00',
    categories: [],
    recentCategories: [],
    selectedCategoryId: '',
    note: '',
    dateValue: '',
    timeValue: '',
    maxDate: '',
    minDate: MIN_TRANSACTION_DATE,
    paymentMethods: PAYMENT_METHODS,
    paymentMethodIndex: 0,
    lifeHint: '今天的生活，也值得被记住。',
    canSubmit: false,
    isSubmitting: false
  },

  onLoad(options) {
    const now = new Date()
    this.setData({
      transactionId: options.id || '',
      isEditing: Boolean(options.id),
      dateValue: formatDate(now),
      timeValue: formatTime(now),
      maxDate: formatDate(now)
    })
    if (options.id) this.loadTransaction(options.id)
    else this.loadCategories('expense')
  },

  loadCategories(type, selectedCategoryId = '') {
    try {
      const services = getApp().services
      let categories = services.categoryService.getByType(type)
      let selectionExists = categories.some(item => item.id === selectedCategoryId)
      if (selectedCategoryId && !selectionExists) {
        try {
          const historical = services.categoryService.getById(selectedCategoryId)
          if (historical.type === type) { categories = [...categories, historical]; selectionExists = true }
        } catch (error) { /* TransactionService will provide the final integrity check. */ }
      }
      const recentCategories = services.transactionService.getRecentCategories(type)
      this.setData({
        categories,
        recentCategories,
        selectedCategoryId: selectionExists ? selectedCategoryId : '',
        canSubmit: selectionExists && hasPositiveAmount(this.data.amountInput)
      })
    } catch (error) {
      this.handleError(error, '分类没有加载出来')
    }
  },

  loadTransaction(id) {
    try {
      const transaction = getApp().services.transactionService.getById(id)
      const date = new Date(transaction.date)
      const amountInput = (transaction.amount / 100).toFixed(2)
      const paymentMethodIndex = Math.max(0, PAYMENT_METHODS.findIndex(item => item.value === transaction.paymentMethod))
      this.setData({
        type: transaction.type,
        amountInput,
        amountDisplay: displayAmount(amountInput),
        lifeHint: transaction.type === 'income' ? '这一份收获，也留下来吧。' : '今天的生活，也值得被记住。',
        note: transaction.note || '',
        dateValue: formatDate(date),
        timeValue: formatTime(date),
        paymentMethodIndex
      })
      this.loadCategories(transaction.type, transaction.categoryId)
    } catch (error) {
      this.handleError(error, '这笔记录已经不存在了')
      setTimeout(() => wx.navigateBack(), 800)
    }
  },

  handleTypeChange(event) {
    if (this.data.isSubmitting) return
    const type = event.currentTarget.dataset.type
    if (type === this.data.type) return
    this.setData({
      type,
      lifeHint: type === 'income' ? '这一份收获，也留下来吧。' : '今天的生活，也值得被记住。',
      canSubmit: false
    })
    this.loadCategories(type)
  },

  handleAmountKey(event) {
    const amountInput = appendAmountKey(this.data.amountInput, event.detail.key)
    this.setData({
      amountInput,
      amountDisplay: displayAmount(amountInput),
      canSubmit: hasPositiveAmount(amountInput) && Boolean(this.data.selectedCategoryId)
    })
  },

  handleCategorySelect(event) {
    this.setData({
      selectedCategoryId: event.detail.id,
      canSubmit: hasPositiveAmount(this.data.amountInput)
    })
  },
  handleNoteInput(event) { this.setData({ note: event.detail.value.slice(0, NOTE_MAX_LENGTH) }) },
  handleDateChange(event) { this.setData({ dateValue: event.detail.value }) },
  handleTimeChange(event) { this.setData({ timeValue: event.detail.value }) },
  handlePaymentMethodChange(event) { this.setData({ paymentMethodIndex: Number(event.detail.value) }) },

  handleSubmit() {
    if (this._isSubmitting || this.data.isSubmitting) return
    if (!this.data.selectedCategoryId) return this.showMessage('请选择分类')

    let amount
    let date
    try {
      amount = yuanToCents(this.data.amountInput)
      if (amount === 0) return this.showMessage('金额要大于 0')
      date = combineLocalDateTime(this.data.dateValue, this.data.timeValue)
      if (date.getTime() > Date.now()) return this.showMessage('不能记录未来时间')
    } catch (error) {
      return this.showMessage('请输入有效金额和时间')
    }

    this._isSubmitting = true
    this.setData({ isSubmitting: true })
    try {
      const input = {
        type: this.data.type,
        amount,
        categoryId: this.data.selectedCategoryId,
        note: this.data.note,
        paymentMethod: this.data.paymentMethods[this.data.paymentMethodIndex].value || null,
        date: date.toISOString()
      }
      const service = getApp().services.transactionService
      if (this.data.isEditing) service.update(this.data.transactionId, input)
      else service.create(input)
      wx.showToast({ title: this.data.isEditing ? '已保存' : '已记录', icon: 'success', duration: 900 })
      setTimeout(() => wx.navigateBack(), 500)
    } catch (error) {
      this._isSubmitting = false
      this.setData({ isSubmitting: false })
      this.handleError(error, '没有记下来，再试一次')
    }
  },

  showMessage(title) { wx.showToast({ title, icon: 'none' }) },
  handleError(error, message) {
    console.error(message, error)
    this.showMessage(message)
  }
})
