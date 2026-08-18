const test = require('node:test')
const assert = require('node:assert/strict')
const { createIslandDailyEvolutionService, millisecondsToNextMidnight } = require('../miniprogram/services/island-daily-evolution-service')

function visual(stage='shore', band=0) { return { version:2,stage,vegetationDensity:band,pathPresence:false,warmLightLevel:0,settlementDensity:0,ambientActivity:0,openness:0,compositionOrder:0,traitBands:{quietness:band,exploration:0,warmth:0,growth:band,mobility:0,home:0},dominantTraits:[],sceneMood:'tidal' } }
function harness(start=new Date(2026,7,13,23,59)) {
  let now=start, state=null, identity=null, currentVisual=visual(), timerFn=null, cleared=false
  const repository={get:()=>state,getIdentitySeed:()=>identity,save:(next,seed)=>{state=JSON.parse(JSON.stringify(next));identity=seed;return state}}
  const profileService={getCandidate:()=>({profile:{lifeTraits:{quietness:currentVisual.traitBands.quietness,exploration:0,warmth:0,growth:currentVisual.traitBands.growth,mobility:0,home:0}},visual:currentVisual,traces:[]})}
  const service=createIslandDailyEvolutionService(repository,profileService,{clock:()=>now,setTimeout:fn=>{timerFn=fn;return 1},clearTimeout:()=>{cleared=true}})
  return {service,getState:()=>state,setState:value=>{state=JSON.parse(JSON.stringify(value))},setNow:value=>{now=value},setVisual:value=>{currentVisual=value},fire:()=>timerFn(),wasCleared:()=>cleared}
}

test('同一天不刷新、重复打开稳定，Candidate 不立即替换 Applied', () => {
  const h=harness(); assert.equal(h.service.handleAppShow(),true)
  const first=h.service.ensureCurrent(), seed=first.dailyState.sceneSeed
  const artworkId=first.artworkSelection.artworkId
  h.setVisual(visual('islet',1)); const same=h.service.ensureCurrent()
  assert.equal(h.service.needsDailyRefresh(),false); assert.equal(same.visual.stage,'shore'); assert.equal(same.candidateDescriptor.stage,'islet'); assert.equal(same.dailyState.sceneSeed,seed); assert.equal(same.artworkSelection.artworkId,artworkId)
})

test('次日只更新候选，三日边界才应用且 Home/Island 共享 Applied State', () => {
  const h=harness(); h.service.handleAppShow(); const first=h.service.ensureCurrent()
  h.setVisual(visual('islet',.5)); h.setNow(new Date(2026,7,14,8,30)); assert.equal(h.service.handleAppShow(),true)
  const home=h.service.ensureCurrent(), island=h.service.ensureCurrent()
  assert.equal(home.visual.stage,'shore'); assert.equal(home.candidateDescriptor.stage,'islet'); assert.deepEqual(home.visual,island.visual); assert.deepEqual(home.artworkSelection,island.artworkSelection); assert.notEqual(home.dailyState.sceneSeed,first.dailyState.sceneSeed)
  h.service.applyThreeDayBoundary(); assert.equal(h.service.ensureCurrent().visual.stage,'islet')
})

test('前台跨午夜检测本地日期、处理 Timer Drift 并重新安排', () => {
  const h=harness(); h.service.handleAppShow(); h.setNow(new Date(2026,7,14,0,0,2)); h.fire()
  assert.equal(h.getState().date,'2026-08-14'); assert.equal(h.service.resolveCurrentIslandDay(),'2026-08-14')
  assert.ok(millisecondsToNextMidnight(new Date(2026,7,13,23,59,0))>59000)
})

test('Timer 提前触发不刷新，App Hide 安全取消，App Show 重新检查', () => {
  const h=harness(new Date(2026,7,13,12)); h.service.handleAppShow(); const generated=h.getState().generatedAt
  h.fire(); assert.equal(h.getState().generatedAt,generated)
  h.service.handleAppHide(); assert.equal(h.wasCleared(),true)
  h.setNow(new Date(2026,7,14,12)); assert.equal(h.service.handleAppShow(),true)
})

test('新的一天不强制产生视觉变化', () => {
  const h=harness(new Date(2026,7,13,12)); h.service.handleAppShow(); h.setNow(new Date(2026,7,14,12)); h.service.handleAppShow()
  assert.equal(h.getState().changeLevel,'NONE')
})

test('本地 23:59 到 00:00 不使用 UTC 日期截取', () => {
  const h=harness(new Date(2026,7,13,23,59,59)); h.service.handleAppShow(); assert.equal(h.getState().date,'2026-08-13')
  h.setNow(new Date(2026,7,14,0,0,0)); h.service.handleAppShow(); assert.equal(h.getState().date,'2026-08-14')
})

test('旧体验版保存的不可用 ArtworkSelection 会升级为当前正式图片', () => {
  const h=harness(); h.service.handleAppShow()
  const old=h.getState()
  h.setState({...old,artworkSelection:{artworkId:'stage1_trace_default_01',assetPath:'',available:false,version:1}})
  const repaired=h.service.ensureCurrent()
  assert.equal(repaired.visual.stage,'shore')
  assert.equal(repaired.artworkSelection.artworkId,'stage1_trace_default_01')
  assert.equal(repaired.artworkSelection.assetPath,'/assets/island/scenes/stage-1/trace_default.png')
  assert.equal(repaired.artworkSelection.available,true)
  assert.deepEqual(h.getState().artworkSelection,repaired.artworkSelection)
})
