const test = require('node:test')
const assert = require('node:assert/strict')
const { calculateIslandProfile, resolveStage } = require('../miniprogram/services/island-profile-calculator')
const { resolveIslandVisual, band } = require('../miniprogram/services/island-visual-resolver')

const now = new Date(2026, 7, 30, 12)
const categories = [
  { id: 'food', name: '餐饮', isArchived: false },
  { id: 'travel', name: '旅行', isArchived: true },
  { id: 'learn', name: '学习', isArchived: false }
]
function tx(day, amount = 100, categoryId = 'food', type = 'expense', index = 0) { return { id: `${day}-${index}`, date: `${day}T12:00:00`, createdAt: `${day}T12:00:00`, amount, categoryId, type } }
function profile(transactions, budgets = []) { return calculateIslandProfile({ transactions, categories }, now, budgets) }

test('空数据与一笔交易保持早期岛屿和不足证据', () => {
  const empty = profile([])
  assert.equal(empty.stage, 'trace'); assert.equal(empty.maturity, 0); assert.equal(empty.isInsufficient, true)
  const one = profile([tx('2026-08-30')])
  assert.equal(one.stage, 'shore'); assert.equal(one.isInsufficient, true); assert.ok(one.maturity < 0.05)
})

test('30 天和 90 天记录提升连续性与成熟度而非打卡归零', () => {
  const days30 = Array.from({ length: 30 }, (_, i) => tx(`2026-08-${String(i + 1).padStart(2,'0')}`, 100, 'food', 'expense', i))
  const days90 = Array.from({ length: 90 }, (_, i) => { const d = new Date(2026, 5, 2 + i, 12); const key = `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`; return tx(key, 100, i % 2 ? 'food' : 'learn', 'expense', i) })
  assert.ok(profile(days30).continuity > 0.9)
  assert.ok(profile(days90).maturity > profile(days30).maturity)
})

test('多样性、节奏、平衡和主要领域均可解释', () => {
  const data = [tx('2026-08-01',100,'food'), tx('2026-08-02',100,'travel'), tx('2026-08-03',100,'learn'), tx('2026-08-04',300,'food'), tx('2026-08-05',600,'food','income')]
  const result = profile(data)
  assert.ok(result.diversity > 0); assert.ok(result.rhythm > 0); assert.ok(result.balance > 0)
  assert.equal(result.dominantLifeAreas[0].area, 'food')
  assert.equal(result.dominantLifeAreas.find(item => item.area === 'travel').categoryName, '旅行')
})

test('稳定性使用相对波动，预算只描述一致性', () => {
  const stable = [tx('2026-06-10',100),tx('2026-07-10',100),tx('2026-08-10',100)]
  const volatile = [tx('2026-06-10',10),tx('2026-07-10',500),tx('2026-08-10',100)]
  assert.ok(profile(stable).stability > profile(volatile).stability)
  assert.ok(profile(stable, [{ month:'2026-06' },{ month:'2026-07' },{ month:'2026-08' }]).stability > profile(stable).stability)
})

test('高低消费缩放不奖励绝对金额且输出确定', () => {
  const low = Array.from({ length: 30 }, (_, i) => tx(`2026-08-${String(i + 1).padStart(2,'0')}`, 100, i % 2 ? 'food' : 'learn', 'expense', i))
  const high = low.map(item => ({ ...item, amount: item.amount * 10 }))
  assert.deepEqual(profile(low), profile(high))
  assert.deepEqual(profile(low), profile(low))
})

test('一天刷 100 笔不能替代 30 个有效记录日', () => {
  const burst = Array.from({ length: 100 }, (_, i) => tx('2026-08-30', 100, 'food', 'expense', i))
  const regular = Array.from({ length: 30 }, (_, i) => tx(`2026-08-${String(i + 1).padStart(2,'0')}`, 100, 'food', 'expense', i))
  assert.ok(profile(burst).maturity < profile(regular).maturity)
})

test('删除交易会重算且归档分类保留语义', () => {
  const data = [tx('2026-08-01',100,'travel'), tx('2026-08-02',100,'food')]
  assert.equal(profile(data).activeDays, 2)
  assert.equal(profile(data.slice(1)).activeDays, 1)
  assert.equal(profile(data).dominantLifeAreas.some(item => item.area === 'travel'), true)
})

test('阶段解析、阈值稳定和视觉描述契约正确', () => {
  assert.equal(resolveStage({ activeDays:0 }), 'trace')
  assert.equal(band(0.34), band(0.60))
  const result = profile(Array.from({ length: 30 }, (_, i) => tx(`2026-08-${String(i + 1).padStart(2,'0')}`,100,i%2?'food':'learn','expense',i)))
  const visual = resolveIslandVisual(result)
  assert.equal(visual.stage, result.stage)
  assert.ok(['steady','changing','tidal'].includes(visual.sceneMood))
  assert.match(visual.explanation.continuity, /最近 30 天/)
})
