const test = require('node:test')
const assert = require('node:assert/strict')
const fs = require('node:fs')
const path = require('node:path')
const root = path.resolve(__dirname, '..')
const read = file => fs.readFileSync(path.join(root, file), 'utf8')

test('Island Scene、Narrative 与 Home Preview 不引入横向溢出', () => {
  const styles = ['miniprogram/components/island-scene/index.wxss','miniprogram/pages/island/index.wxss','miniprogram/pages/home/index.wxss'].map(read).join('\n')
  assert.match(styles, /width:\s*100%/)
  assert.match(styles, /overflow:\s*hidden|overflow-x:\s*hidden/)
  assert.doesNotMatch(styles, /width:\s*[89]\d{2,}rpx|translateX|margin-left:\s*-/)
})

test('Scene 使用 Image 分层且没有 CSS 岛、Emoji 或进度条', () => {
  const wxml = read('miniprogram/components/island-scene/index.wxml') + read('miniprogram/pages/island/index.wxml')
  const wxss = read('miniprogram/components/island-scene/index.wxss')
  assert.match(wxml, /<image/)
  assert.doesNotMatch(wxml, /progress|金币|升级|LV\.|经验/)
  assert.doesNotMatch(wxss, /radial-gradient|linear-gradient/)
})
