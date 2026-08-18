const PAYMENT_METHODS = Object.freeze([
  { value: '', label: '未选择', icon: '' },
  { value: 'wechat', label: '微信支付', icon: '微' },
  { value: 'alipay', label: '支付宝', icon: '支' },
  { value: 'bank_card', label: '银行卡', icon: '卡' },
  { value: 'cash', label: '现金', icon: '现' },
  { value: 'other', label: '其他', icon: '其' }
])

const PAYMENT_METHOD_VALUES = Object.freeze(PAYMENT_METHODS.map(item => item.value).filter(Boolean))

function getPaymentMethod(value) {
  return PAYMENT_METHODS.find(item => item.value === value) || null
}

module.exports = { PAYMENT_METHODS, PAYMENT_METHOD_VALUES, getPaymentMethod }
