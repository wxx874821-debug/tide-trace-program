const test = require('node:test')
const assert = require('node:assert/strict')
const fs = require('node:fs')
const path = require('node:path')
const root = path.resolve(__dirname, '..')
const read = file => fs.readFileSync(path.join(root, file), 'utf8')

test('交易原生 Picker 支持精确历史日期和分钟', () => {
  const wxml = read('miniprogram/pages/addTransaction/index.wxml')
  assert.match(wxml, /mode="date"[^>]*start="\{\{minDate\}\}"[^>]*end="\{\{maxDate\}\}"/)
  assert.match(wxml, /mode="time"/)
})

test('Bills 与 Analytics Month Picker 禁止未来月份', () => {
  for (const page of ['bills', 'analytics']) {
    const wxml = read(`miniprogram/pages/${page}/index.wxml`)
    assert.match(wxml, /fields="month"/)
    assert.match(wxml, /end="\{\{maxMonthDate\}\}"/)
    assert.match(wxml, /arrow-disabled/)
  }
})

test('Budget Month Picker 支持未来 24 个月', () => {
  const js = read('miniprogram/pages/budget/index.js')
  const wxml = read('miniprogram/pages/budget/index.wxml')
  assert.match(js, /shiftMonth\(current, 24\)/)
  assert.match(wxml, /fields="month"[^>]*end="\{\{maxMonthDate\}\}"/)
})
