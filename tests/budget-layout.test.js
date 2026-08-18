const test = require('node:test')
const assert = require('node:assert/strict')
const fs = require('node:fs')
const path = require('node:path')
const root = path.resolve(__dirname, '..')
const wxss = fs.readFileSync(path.join(root, 'miniprogram/pages/budget/index.wxss'), 'utf8')

test('Budget 页面约束在 viewport 且长金额可收缩', () => {
  assert.match(wxss, /\.budget-page\s*\{[^}]*width:\s*100%[^}]*max-width:\s*100%[^}]*overflow-x:\s*hidden/)
  assert.match(wxss, /\.hero-amount\s*\{[^}]*overflow:\s*hidden[^}]*text-overflow:\s*ellipsis/)
  assert.match(wxss, /@media\s*\(max-width:\s*350px\)/)
  assert.doesNotMatch(wxss, /width:\s*[89]\d{2,}rpx|translateX|margin-left:\s*-/)
})
