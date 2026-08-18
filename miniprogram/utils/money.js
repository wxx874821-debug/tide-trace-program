const { AppError } = require('./app-error')
const { ERROR_CODES } = require('../constants/errors')

const MAX_CENTS = 99999999
const YUAN_PATTERN = /^(0|[1-9]\d*)(?:\.(\d{1,2}))?$/

function yuanToCents(value) {
  if (typeof value !== 'string' && typeof value !== 'number') throw invalidAmount(value)
  if (typeof value === 'number' && !Number.isFinite(value)) throw invalidAmount(value)
  const normalized = String(value).trim()
  const match = YUAN_PATTERN.exec(normalized)
  if (!match) throw invalidAmount(value)

  const yuan = Number(match[1])
  const fraction = (match[2] || '').padEnd(2, '0')
  const cents = yuan * 100 + Number(fraction || 0)
  if (!Number.isSafeInteger(cents) || cents > MAX_CENTS) throw invalidAmount(value)
  return cents
}

function centsToYuan(cents) {
  assertCents(cents)
  return (cents / 100).toFixed(2)
}

function formatMoney(cents, options = {}) {
  const amount = centsToYuan(cents)
  const grouped = options.grouping === false
    ? amount
    : amount.replace(/\B(?=(\d{3})+(?!\d))/g, ',')
  return options.symbol === false ? grouped : `${options.symbol || '¥'}${grouped}`
}

function formatSignedMoney(cents, options = {}) {
  if (!Number.isSafeInteger(cents) || Math.abs(cents) > MAX_CENTS) throw invalidAmount(cents)
  const sign = cents < 0 ? '-' : options.showPlus && cents > 0 ? '+' : ''
  return `${sign}${formatMoney(Math.abs(cents), options)}`
}

function addMoney(left, right) {
  assertCents(left)
  assertCents(right)
  const result = left + right
  assertCents(result)
  return result
}

function subtractMoney(left, right) {
  assertCents(left)
  assertCents(right)
  const result = left - right
  if (!Number.isSafeInteger(result)) throw invalidAmount(result)
  return result
}

function sumMoney(values) {
  if (!Array.isArray(values)) throw invalidAmount(values)
  return values.reduce(addMoney, 0)
}

function validateMoney(cents, options = {}) {
  const allowZero = options.allowZero !== false
  return Number.isSafeInteger(cents) && cents >= (allowZero ? 0 : 1) && cents <= MAX_CENTS
}

function assertCents(cents, options) {
  if (!validateMoney(cents, options)) throw invalidAmount(cents)
}

function invalidAmount(value) {
  return new AppError(ERROR_CODES.INVALID_AMOUNT, '金额必须是有效且不超过两位小数的非负数', { value })
}

module.exports = {
  MAX_CENTS,
  yuanToCents,
  centsToYuan,
  formatMoney,
  formatSignedMoney,
  addMoney,
  subtractMoney,
  sumMoney,
  validateMoney
}
