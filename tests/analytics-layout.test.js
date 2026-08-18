const test = require('node:test')
const assert = require('node:assert/strict')
const fs = require('node:fs')
const path = require('node:path')
const root = path.resolve(__dirname, '..')
const read = file => fs.readFileSync(path.join(root, file), 'utf8')

test('Home Quick Add 使用正常文档流和父级水平居中', () => {
  const wxml = read('miniprogram/pages/home/index.wxml')
  const wxss = read('miniprogram/pages/home/index.wxss')
  assert.match(wxml, /class="quick-add-row"[\s\S]*class="add-button"/)
  assert.match(wxss, /\.quick-add-row\s*\{[^}]*display:\s*flex[^}]*justify-content:\s*center/)
  const buttonRule = wxss.match(/\.add-button\s*\{([^}]*)\}/)[1]
  assert.doesNotMatch(buttonRule, /position:\s*fixed|right:|translate/)
  assert.match(buttonRule, /width:\s*128rpx/)
})

test('Analytics 使用安全网格、最大宽度和隐藏横向溢出', () => {
  const wxss = read('miniprogram/pages/analytics/index.wxss')
  assert.match(wxss, /overflow-x:\s*hidden/)
  assert.match(wxss, /repeat\(6,minmax\(0,1fr\)\)/)
  assert.match(wxss, /max-width:\s*100%/)
  assert.doesNotMatch(wxss, /width:\s*[89]\d{2,}rpx|translateX|margin-left:\s*-/)
})
