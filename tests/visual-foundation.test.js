const test = require('node:test')
const assert = require('node:assert/strict')
const fs = require('node:fs')
const path = require('node:path')
const root = path.resolve(__dirname, '..')
const read = value => fs.readFileSync(path.join(root, value), 'utf8')

test('核心页面不再显示英文 eyebrow 标签', () => {
  for (const page of ['home', 'island', 'analytics', 'profile']) {
    const wxml = read(`miniprogram/pages/${page}/index.wxml`)
    assert.doesNotMatch(wxml, />\s*(ISLAND|ANALYTICS|PROFILE)\s*</)
    assert.doesNotMatch(wxml, /class="eyebrow"/)
  }
})

test('Home 不再使用 CSS 几何岛并保留正式资产槽', () => {
  const wxml = read('miniprogram/pages/home/index.wxml')
  const wxss = read('miniprogram/pages/home/index.wxss')
  assert.match(wxml, /home-island-preview__art/)
  assert.doesNotMatch(wxml, /shore-mark|class="sun"|class="shore"/)
  assert.doesNotMatch(wxss, /\.sun\s*\{|\.shore\s*\{/)
})

test('Island 和 Analytics 使用无假插画的资产槽结构', () => {
  const island = read('miniprogram/pages/island/index.wxml')
  const analytics = read('miniprogram/pages/analytics/index.wxml')
  assert.match(island, /island-scene-container/)
  assert.match(island, /island-scene__layer/)
  assert.match(analytics, /analytics-empty__asset/)
  assert.doesNotMatch(island, /<image/)
  assert.match(analytics, /analytics-category-icon/)
})

test('Profile 使用连续 Settings List 而不是每项巨大 Card', () => {
  const profile = read('miniprogram/pages/profile/index.wxml')
  assert.match(profile, /settings-list/)
  assert.equal((profile.match(/setting-row/g) || []).length >= 2, true)
  assert.doesNotMatch(profile, /class="card setting-entry"/)
})

test('正式资产目录和文案规范存在', () => {
  for (const file of ['miniprogram/assets/README.md','miniprogram/assets/asset-guidelines.md','miniprogram/assets/illustrations/README.md','miniprogram/assets/categories/README.md','miniprogram/assets/island/README.md','miniprogram/assets/characters/README.md','miniprogram/assets/icons/README.md','docs/copy-guidelines.md']) {
    assert.equal(fs.existsSync(path.join(root, file)), true)
  }
})

test('语义 Tokens 覆盖颜色、文字、Surface、动效和间距', () => {
  const tokens = read('miniprogram/styles/tokens.wxss')
  for (const token of ['--color-background','--color-text-primary','--color-income','--color-expense','--color-warning-soft','--font-page-title','--font-body','--radius-small','--shadow-subtle','--motion-fast','--page-padding']) assert.match(tokens, new RegExp(token))
})

test('320 至 430px 相关页面无明显横向溢出规则', () => {
  for (const page of ['home','island','analytics','profile']) {
    const wxss = read(`miniprogram/pages/${page}/index.wxss`)
    assert.doesNotMatch(wxss, /width:\s*[89]\d{2,}rpx|translateX|margin-left:\s*-/)
  }
})
