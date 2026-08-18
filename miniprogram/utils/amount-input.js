const { MAX_CENTS, yuanToCents, formatMoney } = require('./money')

function appendAmountKey(current, key) {
  const value = current || '0'
  if (key === 'delete') return value.length <= 1 ? '0' : value.slice(0, -1)
  if (!/^\d$/.test(key) && key !== '.') return value
  if (key === '.') return value.includes('.') ? value : `${value}.`

  const next = value === '0' && !value.includes('.') ? key : `${value}${key}`
  const parts = next.split('.')
  if (parts[1] && parts[1].length > 2) return value
  if (parts[0].length > 6) return value
  try {
    if (!next.endsWith('.') && yuanToCents(next) > MAX_CENTS) return value
  } catch (error) {
    return value
  }
  return next
}

function displayAmount(value) {
  const normalized = value && !value.endsWith('.') ? value : `${value || '0'}0`
  try {
    return formatMoney(yuanToCents(normalized), { grouping: true })
  } catch (error) {
    return '¥0.00'
  }
}

module.exports = { appendAmountKey, displayAmount }

