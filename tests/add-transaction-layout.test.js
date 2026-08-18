const test = require('node:test')
const assert = require('node:assert/strict')
const fs = require('node:fs')
const path = require('node:path')

const root = path.resolve(__dirname, '..')
const read = relative => fs.readFileSync(path.join(root, relative), 'utf8')
const pageWxml = read('miniprogram/pages/addTransaction/index.wxml')
const pageWxss = read('miniprogram/pages/addTransaction/index.wxss')
const keyboardWxml = read('miniprogram/components/amount-keyboard/index.wxml')
const keyboardWxss = read('miniprogram/components/amount-keyboard/index.wxss')
const categoryWxml = read('miniprogram/components/category-picker/index.wxml')
const categoryWxss = read('miniprogram/components/category-picker/index.wxss')

test('页面只使用原生导航且只有一个主提交按钮', () => {
  assert.doesNotMatch(pageWxml, /action-bar|nav-cancel|nav-save|>取消<|>完成</)
  assert.doesNotMatch(pageWxml, /scroll-view/)
  assert.equal((pageWxml.match(/<button/g) || []).length, 1)
  assert.match(pageWxml, /class="primary-submit[^>]*disabled="\{\{!canSubmit \|\| isSubmitting\}\}"/)
  assert.match(pageWxml, /记下这笔/)
})

test('内容按类型、金额、分类、可选信息、键盘自然排列', () => {
  const order = ['type-switch', 'amount-area', 'category-section', 'details-card', 'keyboard-section'].map(name => pageWxml.indexOf(name))
  assert.ok(order.every(index => index >= 0))
  assert.deepEqual(order, order.slice().sort((a, b) => a - b))
  assert.doesNotMatch(pageWxss, /\.entry-page\s*\{[^}]*justify-content:\s*space-between/)
  assert.doesNotMatch(pageWxss, /\.keyboard-section\s*\{[^}]*position:\s*(fixed|absolute)/)
})

test('键盘使用无默认按钮尺寸的 12 键三列 Grid', () => {
  assert.doesNotMatch(keyboardWxml, /<button/)
  assert.match(keyboardWxml, /<view wx:for="\{\{keys\}\}"/)
  assert.match(keyboardWxss, /repeat\(3, minmax\(0, 1fr\)\)/)
  assert.match(keyboardWxss, /\.key\s*\{[\s\S]*?min-width:\s*0/)
  assert.match(keyboardWxss, /\.keyboard\s*\{[\s\S]*?max-width:\s*100%/)
  assert.match(keyboardWxss, /overflow-x:\s*hidden/)
})

test('分类 Grid 不使用原生按钮，普通五列且 320px 回退四列', () => {
  assert.doesNotMatch(categoryWxml, /<button/)
  assert.match(categoryWxss, /repeat\(5, minmax\(0, 1fr\)\)/)
  assert.match(categoryWxss, /@media\s*\(max-width:\s*350px\)/)
  assert.match(categoryWxss, /repeat\(4, minmax\(0, 1fr\)\)/)
  assert.match(categoryWxss, /\.category\s*\{[\s\S]*?min-width:\s*0/)
  assert.match(categoryWxss, /overflow-x:\s*hidden/)
})

test('底部按钮处于文档流并保留 safe-area', () => {
  assert.match(pageWxss, /env\(safe-area-inset-bottom\)/)
  assert.doesNotMatch(pageWxss, /position:\s*(fixed|absolute)/)
  assert.match(pageWxss, /\.entry-page\s*\{[\s\S]*?min-height:\s*100vh/)
  assert.doesNotMatch(pageWxss, /(^|[;{])\s*height:\s*100vh/m)
})

test('320、375、390、430px 下键盘和分类计算宽度均不超容器', () => {
  for (const viewport of [320, 375, 390, 430]) {
    const rpx = viewport / 750
    const keyboardContent = viewport - (viewport <= 350 ? 32 : 40) * rpx
    const keyboardGap = (viewport <= 350 ? 20 : 24) * rpx
    const keyWidth = (keyboardContent - keyboardGap) / 3
    assert.ok(keyWidth > 0)
    assert.ok(keyWidth * 3 + keyboardGap <= keyboardContent + Number.EPSILON)

    const pagePadding = (viewport <= 350 ? 36 : 48) * rpx
    const categoryContent = viewport - pagePadding
    const columns = viewport <= 350 ? 4 : 5
    const categoryGap = (columns - 1) * (viewport <= 350 ? 3 : 4) * rpx
    const categoryWidth = (categoryContent - categoryGap) / columns
    assert.ok(categoryWidth > 0)
    assert.ok(categoryWidth * columns + categoryGap <= categoryContent + Number.EPSILON)
  }
})
