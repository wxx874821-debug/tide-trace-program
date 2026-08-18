const test = require('node:test')
const assert = require('node:assert/strict')
const { calculateAnalytics, formatPercentage } = require('../miniprogram/services/analytics-calculator')
const { buildInsights } = require('../miniprogram/services/insight-engine')
const { presentAnalytics } = require('../miniprogram/utils/analytics-presenter')

const categories = [
  { id: 'food', name: '餐饮', icon: '食', isArchived: false },
  { id: 'travel', name: '出行', icon: '行', isArchived: true }
]
let sequence = 0
function tx(date, amount, categoryId = 'food', type = 'expense') {
  sequence += 1
  return { id: `t${sequence}`, date: `${date}T12:00:00`, createdAt: `${date}T12:00:00`, updatedAt: `${date}T12:00:00`, amount, categoryId, type }
}
function metrics(transactions, month = '2026-08', now = new Date(2026, 7, 13, 12), monthlyBudget = null) {
  return calculateAnalytics({ transactions, categories }, month, now, { monthlyBudget })
}

test('月度事实、分类占比、排序和归档分类名称正确', () => {
  const result = metrics([tx('2026-08-01', 300, 'travel'), tx('2026-08-02', 700), tx('2026-08-03', 1000, 'food', 'income')])
  assert.deepEqual(result.facts, { expense: 1000, income: 1000, balance: 0 })
  assert.equal(result.categories[0].category.name, '餐饮')
  assert.equal(result.categories[0].ratio, 0.7)
  assert.equal(result.categories[1].category.name, '出行')
})

test('Top 5 后合并其他且缺失分类有回退', () => {
  const manyCategories = Array.from({ length: 6 }, (_, index) => ({ id: `c${index}`, name: `分类${index}` }))
  const result = calculateAnalytics({ categories: manyCategories, transactions: manyCategories.map((item, index) => tx(`2026-08-0${index + 1}`, 600 - index * 50, item.id)).concat(tx('2026-08-08', 10, 'missing')) }, '2026-08', new Date(2026, 7, 13), {})
  assert.equal(result.categories.length, 6)
  assert.equal(result.categories[5].category.name, '其他')
  assert.equal(result.categories[5].count, 2)
})

test('六个月趋势补零并正确跨年', () => {
  const result = metrics([tx('2025-12-10', 100), tx('2026-03-10', 300)], '2026-03')
  assert.deepEqual(result.trend.map(item => item.month), ['2025-10','2025-11','2025-12','2026-01','2026-02','2026-03'])
  assert.deepEqual(result.trend.map(item => item.amount), [0,0,100,0,0,300])
})

test('当前月使用上月同期，历史月使用完整上月', () => {
  const current = metrics([tx('2026-08-13', 200), tx('2026-07-13', 100), tx('2026-07-20', 900)])
  assert.equal(current.comparison.previousAmount, 100)
  assert.equal(current.comparison.isSamePeriod, true)
  const history = metrics([tx('2026-06-30', 500), tx('2026-07-20', 200)], '2026-07')
  assert.equal(history.comparison.previousAmount, 500)
  assert.equal(history.comparison.isSamePeriod, false)
})

test('上月为零不会产生 Infinity', () => {
  const result = metrics([tx('2026-08-01', 100)])
  assert.equal(result.comparison.ratio, null)
  assert.equal(result.comparison.hasPreviousRecord, false)
})

test('日均、最高日和星期聚合正确', () => {
  const result = metrics([tx('2026-08-01', 100), tx('2026-08-01', 200), tx('2026-08-02', 500)])
  assert.equal(result.daily.highestDay.amount, 500)
  assert.equal(result.daily.activeDays, 2)
  assert.equal(result.daily.averageAmount, Math.round(800 / 13))
  assert.equal(result.weekdays.rows.reduce((sum, row) => sum + row.amount, 0), 800)
})

test('证据门槛、优先级和最多三条生效', () => {
  const four = metrics(Array.from({ length: 4 }, (_, index) => tx(`2026-08-0${index + 1}`, 100)))
  assert.equal(buildInsights(four).length, 0)
  const five = metrics(Array.from({ length: 5 }, (_, index) => tx(`2026-08-0${index + 1}`, 100)))
  assert.deepEqual(buildInsights(five).map(item => item.type), ['category'])
  const tenTransactions = Array.from({ length: 10 }, (_, index) => tx(`2026-08-${String(index + 1).padStart(2,'0')}`, 100)).concat(tx('2026-07-01', 100))
  const ten = metrics(tenTransactions, '2026-08', new Date(2026, 7, 13), { amount: 2000 })
  const insights = buildInsights(ten)
  assert.equal(insights.length, 3)
  assert.deepEqual(insights.map(item => item.priority), [90,80,70])
  insights.forEach(item => assert.deepEqual(Object.keys(item), ['id','type','priority','title','body','evidence']))
})

test('预算与无预算、空数据和百分比格式正确', () => {
  assert.equal(metrics([]).isEmpty, true)
  assert.equal(metrics([]).budget, null)
  assert.equal(metrics([tx('2026-08-01', 400)], '2026-08', new Date(2026,7,13), { amount: 1000 }).budget.remainingAmount, 600)
  assert.equal(formatPercentage(0.32), '32%')
  assert.equal(formatPercentage(0.325), '32.5%')
})

test('跨月编辑和删除后的新快照立即刷新', () => {
  const original = tx('2026-08-01', 100)
  assert.equal(metrics([original]).facts.expense, 100)
  assert.equal(metrics([{ ...original, date: '2026-07-31T12:00:00', amount: 250 }]).facts.expense, 0)
  assert.equal(metrics([]).facts.expense, 0)
})

test('负结余和超预算在展示层保持可用', () => {
  const result = metrics([tx('2026-08-01', 1200)], '2026-08', new Date(2026,7,13), { amount: 1000 })
  const presented = presentAnalytics(result)
  assert.match(presented.facts.balanceLabel, /^-/)
  assert.match(presented.facts.budgetRemainingLabel, /^-/)
})
