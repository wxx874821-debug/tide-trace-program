const test = require('node:test')
const assert = require('node:assert/strict')
const { daysInMonth, getMonthTiming, calculateSpendingPace, calculateBudgetSummary } = require('../miniprogram/services/budget-calculator')

test('月份天数正确处理普通年和闰年', () => {
  assert.equal(daysInMonth('2024-02'), 29)
  assert.equal(daysInMonth('2025-02'), 28)
  assert.equal(daysInMonth('2026-04'), 30)
  assert.equal(daysInMonth('2026-08'), 31)
})

test('当前月计算真实剩余、进度与日均可安排', () => {
  const result = calculateBudgetSummary(300000, 128000, '2026-08', new Date(2026, 7, 14, 12))
  assert.equal(result.remainingAmount, 172000)
  assert.equal(result.progress, 128000 / 300000)
  assert.equal(result.daysRemaining, 18)
  assert.equal(result.dailyAvailable, Math.floor(172000 / 18))
})

test('超预算保留负剩余并避免进度截断', () => {
  const result = calculateBudgetSummary(300000, 320000, '2026-08', new Date(2026, 7, 14))
  assert.equal(result.remainingAmount, -20000)
  assert.ok(result.progress > 1)
  assert.equal(result.status, 'exceeded')
  assert.equal(result.pace, 'over')
  assert.equal(result.dailyAvailable, null)
})

test('零预算计算不会产生 NaN 或 Infinity', () => {
  const result = calculateBudgetSummary(0, 0, '2026-08', new Date(2026, 7, 1))
  assert.equal(result.progress, 0)
  assert.equal(Number.isFinite(result.progress), true)
})

test('过去和未来月份不计算日均可安排', () => {
  const now = new Date(2026, 7, 13)
  assert.equal(calculateBudgetSummary(10000, 5000, '2026-07', now).dailyAvailable, null)
  assert.equal(calculateBudgetSummary(10000, 0, '2026-09', now).dailyAvailable, null)
  assert.equal(getMonthTiming('2026-07', now).period, 'past')
  assert.equal(getMonthTiming('2026-09', now).period, 'future')
})

test('消费节奏同时考虑预算进度和时间进度', () => {
  assert.equal(calculateSpendingPace(6000, 10000, { period: 'current', timeProgress: 0.1 }).pace, 'fast')
  assert.equal(calculateSpendingPace(6000, 10000, { period: 'current', timeProgress: 0.8 }).pace, 'comfortable')
  assert.equal(calculateSpendingPace(5000, 10000, { period: 'current', timeProgress: 0.5 }).pace, 'balanced')
  assert.equal(calculateBudgetSummary(10000, 6000, '2026-08', new Date(2026, 7, 3)).status, 'attention')
})
