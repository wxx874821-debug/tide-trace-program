const test = require('node:test')
const assert = require('node:assert/strict')
const { calculateIslandProfile, calculateTraits } = require('../miniprogram/services/island-profile-calculator')
const { resolveIslandVisual } = require('../miniprogram/services/island-visual-resolver')
const { hysteresisBand, stabilizeDescriptor, detectIslandChange } = require('../miniprogram/services/island-change-detector')
const { resolveSeason, resolveDayPeriod } = require('../miniprogram/services/island-atmosphere')

const categories = ['餐饮','交通','旅行','学习','健康','住房'].map((name,index)=>({id:`c${index}`,name,isArchived:index===2}))
const now = new Date(2026,7,30,12)
function tx(date, categoryId='c0', amount=100, type='expense', index=0) { return { id:`${date}-${index}`, date:`${date}T12:00:00`, createdAt:`${date}T12:00:00`, categoryId, amount, type } }
function profile(data,budgets=[]) { return calculateIslandProfile({transactions:data,categories},now,budgets) }

test('Formation 重视时间、活跃日周月并防止单日刷量', () => {
  const burst=Array.from({length:100},(_,i)=>tx('2026-08-30','c0',100,'expense',i))
  const regular=Array.from({length:30},(_,i)=>tx(`2026-08-${String(i+1).padStart(2,'0')}`,'c0',100,'expense',i))
  assert.ok(profile(regular).formation.score > profile(burst).formation.score * 3)
  assert.equal(profile(burst).formation.activeDays,1)
  assert.ok(profile(regular).formation.activeWeeks>=4)
})

test('六个 Life Traits 连续混合并提取 dominant traits', () => {
  const data=[tx('2026-08-01','c3'),tx('2026-08-02','c5'),tx('2026-08-03','c0'),tx('2026-08-04','c4'),tx('2026-08-05','c1')]
  const result=profile(data)
  for(const key of ['quietness','exploration','warmth','growth','mobility','home']) assert.ok(result.lifeTraits[key]>=0&&result.lifeTraits[key]<=1)
  assert.equal(result.dominantTraits.length,3)
  assert.ok(new Set(Object.values(result.lifeTraits)).size>1)
})

test('Quiet/Home、Exploration/Mobility 与 Growth 信号方向正确', () => {
  const base={ categoryDistribution:{}, expenseStability:.5, recordingContinuity:.5, categoryDiversity:.2, recentVsHistoricalChange:0, historicalConsistency:.5, activeMonths:2, recordingRhythm:.5, activityVariation:.2 }
  const quiet=calculateTraits({...base,categoryDistribution:{'学习':.5,'住房':.5}})
  const explore=calculateTraits({...base,categoryDistribution:{'旅行':.6,'交通':.4}})
  const growth=calculateTraits({...base,categoryDistribution:{'学习':.5,'健康':.5}})
  assert.ok(quiet.quietness>explore.quietness); assert.ok(quiet.home>explore.home)
  assert.ok(explore.exploration>quiet.exploration); assert.ok(explore.mobility>quiet.mobility)
  assert.ok(growth.growth>explore.growth)
})

test('金额缩放、收入缩放与预算结果不改变岛的美丑', () => {
  const data=Array.from({length:20},(_,i)=>tx(`2026-08-${String(i+1).padStart(2,'0')}`,`c${i%4}`,100,i%5===0?'income':'expense',i))
  const scaled=data.map(item=>({...item,amount:item.amount*10}))
  assert.deepEqual(profile(data).lifeTraits,profile(scaled).lifeTraits)
  assert.deepEqual(resolveIslandVisual(profile(data)),resolveIslandVisual(profile(scaled)))
  const overBudget=profile(data,[{month:'2026-08',amount:1}]), generous=profile(data,[{month:'2026-08',amount:999999}])
  assert.deepEqual(overBudget.lifeTraits,generous.lifeTraits)
})

test('Formation 不剧烈倒退且 Hysteresis 抑制边界抖动', () => {
  const previous={stage:'settled',traitBands:{quietness:.5,exploration:.5,warmth:.5,growth:.5,mobility:.5,home:.5}}
  const candidate={stage:'shore',traitBands:{},pathPresence:false,settlementDensity:0}
  const p={lifeTraits:{quietness:.59,exploration:.61,warmth:.59,growth:.61,mobility:.59,home:.61}}
  assert.equal(stabilizeDescriptor(candidate,p,previous).stage,'settled')
  assert.equal(hysteresisBand(.59,.5),.5); assert.equal(hysteresisBand(.61,.5),.5)
})

test('Change Detector 区分 NONE、SUBTLE、STRUCTURAL', () => {
  const base={stage:'islet',pathPresence:true,settlementDensity:0,vegetationDensity:.5,warmLightLevel:.5,ambientActivity:0,openness:.5,compositionOrder:0,traitBands:{home:.5}}
  assert.equal(detectIslandChange(base,{...base}),'NONE')
  assert.equal(detectIslandChange(base,{...base,warmLightLevel:1}),'SUBTLE')
  assert.equal(detectIslandChange(base,{...base,stage:'settled'}),'STRUCTURAL')
})

test('Season 与 Day Period 使用本地时间且午夜仍为 night', () => {
  assert.equal(resolveSeason(new Date(2026,3,1)),'spring'); assert.equal(resolveSeason(new Date(2026,9,1)),'autumn')
  assert.equal(resolveSeason(new Date(2026,3,1),'south'),'autumn')
  assert.equal(resolveDayPeriod(new Date(2026,7,14,0,0)),'night')
  assert.equal(resolveDayPeriod(new Date(2026,7,14,8,0)),'morning')
  assert.equal(resolveDayPeriod(new Date(2026,7,14,19,0)),'evening')
})
