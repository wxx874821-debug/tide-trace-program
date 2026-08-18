const test=require('node:test')
const assert=require('node:assert/strict')
const fs=require('node:fs')
const path=require('node:path')
const root=path.resolve(__dirname,'..')
const read=file=>fs.readFileSync(path.join(root,file),'utf8')

test('Home 与 Island 将同一 ArtworkSelection 传给 Renderer',()=>{
  const homeJs=read('miniprogram/pages/home/index.js'), homeWxml=read('miniprogram/pages/home/index.wxml')
  const islandJs=read('miniprogram/pages/island/index.js'), islandWxml=read('miniprogram/pages/island/index.wxml')
  assert.match(homeJs,/islandArtwork: island\.artworkSelection/); assert.match(islandJs,/artworkSelection: result\.artworkSelection/)
  assert.match(homeWxml,/artwork="\{\{islandArtwork\}\}"/); assert.match(islandWxml,/artwork="\{\{artworkSelection\}\}"/)
})

test('完整 Artwork 使用 aspectFit、水平居中且不拉伸溢出',()=>{
  const wxml=read('miniprogram/components/island-scene/index.wxml'), wxss=read('miniprogram/components/island-scene/index.wxss')
  assert.match(wxml,/class="scene__artwork"[^>]*mode="aspectFit"/)
  assert.match(wxss,/\.scene__artwork\s*\{[^}]*width:\s*100%[^}]*height:\s*100%/)
  assert.match(read('miniprogram/pages/island/index.wxss'),/aspect-ratio:\s*4\s*\/\s*3/)
  assert.doesNotMatch(wxss,/translateX|margin-left:\s*-/)
})

test('Island Renderer 宿主填满 4:3 容器且 Artwork 位于 Surface 上方',()=>{
  const component=read('miniprogram/components/island-scene/index.wxss')
  const page=read('miniprogram/pages/island/index.wxss')
  assert.match(component,/:host\s*\{[^}]*display:\s*block[^}]*width:\s*100%[^}]*height:\s*100%/s)
  assert.match(component,/\.scene__artwork\s*\{[^}]*position:\s*absolute[^}]*z-index:\s*1[^}]*width:\s*100%[^}]*height:\s*100%/s)
  assert.match(component,/\.scene__neutral\s*\{[^}]*z-index:\s*0/s)
  assert.match(page,/\.island-scene__layer\s*\{[^}]*position:\s*absolute[^}]*z-index:\s*1[^}]*inset:\s*0[^}]*width:\s*100%[^}]*height:\s*100%/s)
  assert.match(page,/\.island-scene__overlay\s*\{[^}]*z-index:\s*3/s)
})

test('Page 不直接解析 Trait 或散落 Artwork 路径',()=>{
  const pages=read('miniprogram/pages/home/index.js')+read('miniprogram/pages/island/index.js')
  assert.doesNotMatch(pages,/assets\/island\/scenes/)
  assert.doesNotMatch(pages,/categoryDistribution|absoluteExpense|incomeAmount/)
})
