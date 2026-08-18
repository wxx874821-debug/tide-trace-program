const test=require('node:test')
const assert=require('node:assert/strict')
const fs=require('node:fs')
const path=require('node:path')
const { ISLAND_ARTWORK_MANIFEST, TRAITS, VISUAL_STYLE }=require('../miniprogram/constants/island-artworks')
const { resolveArchetype, resolveIslandArtwork }=require('../miniprogram/services/island-artwork-resolver')
const { calculateIslandProfile }=require('../miniprogram/services/island-profile-calculator')
const { resolveIslandVisual }=require('../miniprogram/services/island-visual-resolver')

function descriptor(stage='settled', dominant='quietness', secondary='home') { const values=Object.fromEntries(TRAITS.map(t=>[t,.2])); values[dominant]=.85; values[secondary]=.55; return {version:2,stage,traitValues:values,traitBands:values,pathPresence:true,settlementDensity:.5,vegetationDensity:.5,warmLightLevel:.5,ambientActivity:.5,openness:.5,compositionOrder:.5} }
function availableManifest() { return ISLAND_ARTWORK_MANIFEST.map(item=>({...item,available:true})) }

test('Artwork Manifest 字段、路径、风格与 4:3 规格有效',()=>{
  assert.equal(ISLAND_ARTWORK_MANIFEST.length,19)
  const ids=new Set()
  ISLAND_ARTWORK_MANIFEST.forEach(item=>{ for(const key of ['id','stage','trait','path','available','version','aspectRatio','visualStyle','description']) assert.ok(Object.hasOwn(item,key)); assert.equal(item.aspectRatio,'4:3'); assert.equal(item.visualStyle,VISUAL_STYLE); assert.match(item.path,/\/assets\/island\/scenes\/stage-[0-4]\//); assert.equal(ids.has(item.id),false); ids.add(item.id) })
})

test('Stage 0、1、2 只解析 Formation Default',()=>{
  const manifest=availableManifest()
  assert.equal(resolveIslandArtwork({formationStage:'trace'},descriptor('trace'),{manifest}).trait,'default')
  assert.equal(resolveIslandArtwork({formationStage:'shore'},descriptor('shore'),{manifest}).artworkId,'stage1_trace_default_01')
  assert.equal(resolveIslandArtwork({formationStage:'islet'},descriptor('islet'),{manifest}).artworkId,'stage2_shore_default_01')
})

test('Stage 3 六项 Trait 与 balanced 均准确解析',()=>{
  const manifest=availableManifest()
  for(const trait of TRAITS) assert.equal(resolveIslandArtwork({formationStage:'settled'},descriptor('settled',trait),{manifest}).artworkId,`stage3_${trait}_01`)
  const middle=descriptor(); middle.traitValues=Object.fromEntries(TRAITS.map(t=>[t,.5]))
  assert.equal(resolveIslandArtwork({formationStage:'settled'},middle,{manifest}).artworkId,'stage3_balanced_01')
})

test('Stage 4 按 Trait 解析且保留 secondary trait',()=>{
  const result=resolveIslandArtwork({formationStage:'lived_in'},descriptor('lived_in','exploration','mobility'),{manifest:availableManifest()})
  assert.equal(result.artworkId,'stage4_exploration_01'); assert.equal(result.secondaryTrait,'mobility')
})

test('无明显 Dominant Trait 使用 balanced',()=>{
  const close=descriptor(); close.traitValues={quietness:.7,exploration:.65,warmth:.2,growth:.2,mobility:.2,home:.2}
  assert.equal(resolveArchetype(close).visualArchetype,'balanced')
})

test('Exact 缺失依次回退 balanced、default、Neutral',()=>{
  let manifest=availableManifest().map(item=>item.id==='stage3_quietness_01'?{...item,available:false}:item)
  assert.equal(resolveIslandArtwork({formationStage:'settled'},descriptor(),{manifest}).fallbackReason,'balanced-fallback')
  manifest=manifest.map(item=>item.id==='stage3_balanced_01'?{...item,available:false}:item)
  assert.equal(resolveIslandArtwork({formationStage:'settled'},descriptor(),{manifest}).fallbackReason,'default-fallback')
  const unavailableManifest=ISLAND_ARTWORK_MANIFEST.map(item=>({...item,available:false}))
  const unavailable=resolveIslandArtwork({formationStage:'settled'},descriptor(),{manifest:unavailableManifest})
  assert.equal(unavailable.available,false); assert.equal(unavailable.assetPath,''); assert.equal(unavailable.fallbackReason,'asset-unavailable')
  assert.equal(resolveIslandArtwork({formationStage:'settled'},descriptor(),{manifest:[]}).fallbackReason,'manifest-missing')
})

test('金额 ×10 不改变 Artwork Archetype',()=>{
  const categories=[{id:'a',name:'旅行'},{id:'b',name:'交通'},{id:'c',name:'餐饮'}]
  const data=Array.from({length:30},(_,i)=>({id:String(i),date:`2026-08-${String(i+1).padStart(2,'0')}T12:00:00`,createdAt:'2026-08-01T00:00:00',type:'expense',categoryId:categories[i%3].id,amount:100}))
  const now=new Date(2026,7,30,12), scaled=data.map(item=>({...item,amount:item.amount*10}))
  const a=resolveIslandArtwork(null,resolveIslandVisual(calculateIslandProfile({transactions:data,categories},now,[])),{manifest:availableManifest()})
  const b=resolveIslandArtwork(null,resolveIslandVisual(calculateIslandProfile({transactions:scaled,categories},now,[])),{manifest:availableManifest()})
  assert.equal(a.visualArchetype,b.visualArchetype); assert.equal(a.artworkId,b.artworkId)
})

test('开发 Override 不改变生产输入并可预览目标组合',()=>{
  const input=descriptor('shore'), before=JSON.stringify(input)
  const forced=resolveIslandArtwork({formationStage:'shore'},input,{manifest:availableManifest(),forceStage:3,forceTrait:'exploration'})
  assert.equal(forced.artworkId,'stage3_exploration_01'); assert.equal(JSON.stringify(input),before)
})

test('Production 已移除 Island Debug 与 Force 控件',()=>{
  const root=path.resolve(__dirname,'..'), js=fs.readFileSync(path.join(root,'miniprogram/pages/island/index.js'),'utf8'), wxml=fs.readFileSync(path.join(root,'miniprogram/pages/island/index.wxml'),'utf8')
  assert.doesNotMatch(js,/showDebug|forceStage|forceTrait|changeDev|applyDevOverride/); assert.doesNotMatch(wxml,/Development|Force Stage|Force Trait|debug-panel/)
})
