const test = require('node:test')
const assert = require('node:assert/strict')
const dateUtils = require('../miniprogram/utils/date')

test('日期格式和日期键使用本地日历', () => {
  const value = new Date(2026, 7, 13, 9, 5, 7, 123)
  assert.equal(dateUtils.formatDate(value), '2026-08-13')
  assert.equal(dateUtils.formatDateTime(value), '2026-08-13 09:05:07')
  assert.equal(dateUtils.getTodayKey(value), '2026-08-13')
  assert.equal(dateUtils.getMonthKey(value), '2026-08')
})

test('日和月边界正确', () => {
  const value = new Date(2024, 1, 15, 12)
  assert.equal(dateUtils.startOfDay(value).getHours(), 0)
  assert.equal(dateUtils.endOfDay(value).getMilliseconds(), 999)
  assert.equal(dateUtils.formatDate(dateUtils.startOfMonth(value)), '2024-02-01')
  assert.equal(dateUtils.formatDate(dateUtils.endOfMonth(value)), '2024-02-29')
  assert.equal(dateUtils.isSameDay(value, new Date(2024, 1, 15, 23)), true)
  assert.equal(dateUtils.isSameDay(value, new Date(2024, 1, 16)), false)
})

test('拒绝无效日期', () => {
  assert.throws(() => dateUtils.formatDate('not-a-date'), TypeError)
})

test('本地日期时间组合正确并拒绝非法日期', () => {
  const value = dateUtils.combineLocalDateTime('2026-08-13', '00:00')
  assert.equal(dateUtils.formatDateTime(value), '2026-08-13 00:00:00')
  assert.throws(() => dateUtils.combineLocalDateTime('2026-02-30', '10:00'), TypeError)
})

test('统一日期工具覆盖月份范围、跨年、闰年和本地边界', () => {
  assert.equal(dateUtils.formatDate(dateUtils.parseDate('2024-02-29')), '2024-02-29')
  assert.throws(() => dateUtils.parseDate('2025-02-29'), TypeError)
  assert.equal(dateUtils.previousMonth('2026-01'), '2025-12')
  assert.equal(dateUtils.nextMonth('2025-12'), '2026-01')
  assert.equal(dateUtils.daysInMonth('2024-02'), 29)
  assert.equal(dateUtils.formatTime(dateUtils.combineLocalDateTime('2026-08-13', '23:59')), '23:59')
  assert.equal(dateUtils.formatTime(dateUtils.combineLocalDateTime('2026-08-13', '00:00')), '00:00')
  assert.equal(dateUtils.isSameMonth(new Date(2026, 7, 1), new Date(2026, 7, 31)), true)
})
