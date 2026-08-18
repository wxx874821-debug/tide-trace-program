const { TRANSACTION_TYPES } = require('./transaction')

const DEFAULT_CATEGORY_DEFINITIONS = Object.freeze([
  { name: '餐饮', iconKey: 'utensils', type: TRANSACTION_TYPES.EXPENSE },
  { name: '交通', iconKey: 'bus', type: TRANSACTION_TYPES.EXPENSE },
  { name: '购物', iconKey: 'shopping', type: TRANSACTION_TYPES.EXPENSE },
  { name: '娱乐', iconKey: 'music', type: TRANSACTION_TYPES.EXPENSE },
  { name: '学习', iconKey: 'book', type: TRANSACTION_TYPES.EXPENSE },
  { name: '住房', iconKey: 'house', type: TRANSACTION_TYPES.EXPENSE },
  { name: '医疗', iconKey: 'medical', type: TRANSACTION_TYPES.EXPENSE },
  { name: '旅行', iconKey: 'luggage', type: TRANSACTION_TYPES.EXPENSE },
  { name: '数码', iconKey: 'laptop', type: TRANSACTION_TYPES.EXPENSE },
  { name: '健康', iconKey: 'health', type: TRANSACTION_TYPES.EXPENSE },
  { name: '其他', iconKey: 'sparkles', type: TRANSACTION_TYPES.EXPENSE },
  { name: '工资', iconKey: 'wallet', type: TRANSACTION_TYPES.INCOME },
  { name: '兼职', iconKey: 'work', type: TRANSACTION_TYPES.INCOME },
  { name: '奖金', iconKey: 'bonus', type: TRANSACTION_TYPES.INCOME },
  { name: '红包', iconKey: 'gift', type: TRANSACTION_TYPES.INCOME },
  { name: '退款', iconKey: 'refund', type: TRANSACTION_TYPES.INCOME },
  { name: '投资收益', iconKey: 'investment', type: TRANSACTION_TYPES.INCOME },
  { name: '其他收入', iconKey: 'sparkles', type: TRANSACTION_TYPES.INCOME }
])

module.exports = { DEFAULT_CATEGORY_DEFINITIONS }
