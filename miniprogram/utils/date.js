function toValidDate(value) {
  const date = value instanceof Date ? new Date(value.getTime()) : new Date(value)
  if (Number.isNaN(date.getTime())) throw new TypeError('无效日期')
  return date
}

function pad(value) {
  return String(value).padStart(2, '0')
}

function formatDate(value) {
  const date = toValidDate(value)
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`
}

const MIN_TRANSACTION_DATE = '2000-01-01'

function parseDate(value) {
  if (value instanceof Date) return toValidDate(value)
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(value))
  if (!match) return toValidDate(value)
  const date = new Date(Number(match[1]), Number(match[2]) - 1, Number(match[3]))
  if (formatDate(date) !== value) throw new TypeError('无效日期')
  return date
}

function formatDateTime(value) {
  const date = toValidDate(value)
  return `${formatDate(date)} ${pad(date.getHours())}:${pad(date.getMinutes())}:${pad(date.getSeconds())}`
}

function formatTime(value) {
  const date = toValidDate(value)
  return `${pad(date.getHours())}:${pad(date.getMinutes())}`
}

function combineLocalDateTime(dateValue, timeValue) {
  const dateParts = String(dateValue).split('-').map(Number)
  const timeParts = String(timeValue).split(':').map(Number)
  if (dateParts.length !== 3 || timeParts.length < 2 || dateParts.some(Number.isNaN) || timeParts.some(Number.isNaN)) {
    throw new TypeError('无效日期或时间')
  }
  const result = new Date(dateParts[0], dateParts[1] - 1, dateParts[2], timeParts[0], timeParts[1], 0, 0)
  if (
    result.getFullYear() !== dateParts[0] ||
    result.getMonth() !== dateParts[1] - 1 ||
    result.getDate() !== dateParts[2] ||
    result.getHours() !== timeParts[0] ||
    result.getMinutes() !== timeParts[1]
  ) throw new TypeError('无效日期或时间')
  return result
}

function getTodayKey(now = new Date()) {
  return formatDate(now)
}

function getMonthKey(value = new Date()) {
  const date = toValidDate(value)
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}`
}

function parseMonthKey(month) {
  const match = /^(\d{4})-(\d{2})$/.exec(String(month))
  if (!match) throw new TypeError('无效月份')
  const date = new Date(Number(match[1]), Number(match[2]) - 1, 1)
  if (date.getFullYear() !== Number(match[1]) || date.getMonth() !== Number(match[2]) - 1) throw new TypeError('无效月份')
  return date
}

function shiftMonth(month, offset) {
  const date = typeof month === 'string' ? parseMonthKey(month) : startOfMonth(month)
  return getMonthKey(new Date(date.getFullYear(), date.getMonth() + Number(offset), 1))
}

function getTrailingMonthKeys(month, count = 6) {
  if (!Number.isInteger(count) || count < 1) throw new TypeError('月份数量无效')
  return Array.from({ length: count }, (_, index) => shiftMonth(month, index - count + 1))
}

function getMonthLabel(month) {
  const date = parseMonthKey(month)
  return `${date.getFullYear()} 年 ${date.getMonth() + 1} 月`
}

function getMonthRange(value) { return { start: startOfMonth(typeof value === 'string' ? parseMonthKey(value) : value), end: endOfMonth(typeof value === 'string' ? parseMonthKey(value) : value) } }
function getDayRange(value) { return { start: startOfDay(value), end: endOfDay(value) } }
function previousMonth(value) { return shiftMonth(value, -1) }
function nextMonth(value) { return shiftMonth(value, 1) }
function daysInMonth(value) { return endOfMonth(typeof value === 'string' ? parseMonthKey(value) : value).getDate() }
function isFuture(value, now = new Date()) { return toValidDate(value).getTime() > toValidDate(now).getTime() }
function isSameMonth(left, right) { return getMonthKey(left) === getMonthKey(right) }
function clampDate(value, minimum, maximum) {
  const time = toValidDate(value).getTime()
  return new Date(Math.min(toValidDate(maximum).getTime(), Math.max(toValidDate(minimum).getTime(), time)))
}

function startOfDay(value) {
  const date = toValidDate(value)
  date.setHours(0, 0, 0, 0)
  return date
}

function endOfDay(value) {
  const date = toValidDate(value)
  date.setHours(23, 59, 59, 999)
  return date
}

function startOfMonth(value) {
  const date = toValidDate(value)
  return new Date(date.getFullYear(), date.getMonth(), 1, 0, 0, 0, 0)
}

function endOfMonth(value) {
  const date = toValidDate(value)
  return new Date(date.getFullYear(), date.getMonth() + 1, 0, 23, 59, 59, 999)
}

function isSameDay(left, right) {
  return formatDate(left) === formatDate(right)
}

module.exports = {
  formatDate,
  parseDate,
  MIN_TRANSACTION_DATE,
  formatDateTime,
  formatTime,
  combineLocalDateTime,
  getTodayKey,
  getMonthKey,
  parseMonthKey,
  shiftMonth,
  getTrailingMonthKeys,
  getMonthLabel,
  getMonthRange,
  getDayRange,
  previousMonth,
  nextMonth,
  daysInMonth,
  isFuture,
  isSameMonth,
  clampDate,
  startOfDay,
  endOfDay,
  startOfMonth,
  endOfMonth,
  isSameDay
}
