const test = require('node:test')
const assert = require('node:assert/strict')
const fs = require('node:fs')
const path = require('node:path')
const { resolveIslandScene } = require('../miniprogram/services/island-scene-resolver')

function descriptor(stage, changes = {}) { return { stage, vegetationDensity: 0, pathPresence: false, warmLightLevel: 0, settlementDensity: 0, ambientActivity: 0, sceneMood: 'tidal', ...changes } }
const availableManifest = [
  ['world_sky_watercolor_01','background'],['world_water_calm_01','water'],['world_tide_trace_01','water'],['world_sandbar_01','terrain'],['world_terrain_early_01','terrain'],['nature_grass_sparse_01','vegetation'],['nature_grass_soft_01','vegetation'],['nature_rocks_01','props'],['nature_vegetation_sparse_01','vegetation'],['nature_vegetation_soft_01','vegetation'],['life_path_early_01','paths'],['ambience_tide_soft_01','effects'],['foreground_watercolor_01','foreground'],['preview_tide_shore_01','preview'],
  ['background_storybook_01','background'],['water_calm_01','water'],['terrain_shore_01','terrain'],['terrain_islet_01','terrain'],['terrain_settled_01','terrain'],['vegetation_sparse_01','vegetation'],['vegetation_soft_01','vegetation'],['vegetation_lush_01','vegetation'],['path_soft_01','paths'],['structure_life_01','structures'],['props_warm_light_01','props'],['effects_ambient_01','effects'],['foreground_grass_01','foreground'],['preview_island_01','preview']
].map(([id, layer]) => ({ id, layer, path: `/assets/${id}.webp`, anchor: { x: .5, y: .5 }, tags: id.includes('ambient') ? ['ambient'] : [], available: true }))

test('空 Manifest 和 Stage 0 安全返回 SceneDefinition', () => {
  const empty = resolveIslandScene(descriptor('trace'), { manifest: [] })
  assert.equal(empty.hasArtwork, false)
  assert.deepEqual(empty.renderLayers, [])
  assert.ok(empty.missingAssets.length > 0)
  const stage0 = resolveIslandScene(descriptor('trace'), { manifest: availableManifest })
  assert.ok(stage0.background.length && stage0.water.length)
})

test('Stage 1 到 Stage 4 使用同一阶段体系并逐步组合生活层', () => {
  const s1 = resolveIslandScene(descriptor('shore'), { manifest: availableManifest })
  const s2 = resolveIslandScene(descriptor('islet', { vegetationDensity:.5, pathPresence:true }), { manifest: availableManifest })
  const s3 = resolveIslandScene(descriptor('settled', { vegetationDensity:1, pathPresence:true, warmLightLevel:.5, settlementDensity:.5 }), { manifest: availableManifest })
  const s4 = resolveIslandScene(descriptor('lived_in', { vegetationDensity:1, pathPresence:true, warmLightLevel:1, settlementDensity:1, ambientActivity:1 }), { manifest: availableManifest })
  assert.ok(s1.terrain.length && s1.structures.length === 0)
  assert.ok(s2.paths.length && s2.structures.length === 0)
  assert.ok(s3.structures.length && s3.props.length)
  assert.ok(s4.effects.length)
})

test('Descriptor 的植被与聚居档位映射正确', () => {
  const sparse = resolveIslandScene(descriptor('settled', { vegetationDensity:0, settlementDensity:.5 }), { manifest: availableManifest })
  const lush = resolveIslandScene(descriptor('settled', { vegetationDensity:1, settlementDensity:1 }), { manifest: availableManifest })
  assert.equal(sparse.vegetation[0].id, 'vegetation_sparse_01')
  assert.equal(lush.vegetation[0].id, 'vegetation_lush_01')
  assert.equal(lush.structures.length, 1)
})

test('缺失资源跳过渲染且相同 Descriptor 输出确定', () => {
  const input = descriptor('islet', { vegetationDensity:.5, pathPresence:true })
  const missing = resolveIslandScene(input)
  assert.equal(missing.hasArtwork, false)
  assert.ok(missing.missingAssets.length >= 4)
  assert.deepEqual(resolveIslandScene(input, { manifest: availableManifest }), resolveIslandScene(input, { manifest: availableManifest }))
})

test('Home Preview 与完整场景共享 Descriptor 且保持轻量', () => {
  const input = descriptor('settled', { vegetationDensity:1, pathPresence:true, settlementDensity:1 })
  const full = resolveIslandScene(input, { manifest: availableManifest })
  const preview = resolveIslandScene(input, { manifest: availableManifest, mode:'preview' })
  assert.equal(preview.stage, full.stage)
  assert.equal(preview.resolvedAssets.length, 1)
  assert.ok(preview.resolvedAssets.length < full.resolvedAssets.length)
})

test('Scene Definition 不包含金融字段', () => {
  const serialized = JSON.stringify(resolveIslandScene(descriptor('lived_in'), { manifest: availableManifest }))
  assert.doesNotMatch(serialized, /expense|income|budget|transaction/i)
})

test('Renderer 不依赖 Transaction、Budget、Repository 或 Storage', () => {
  const root = path.resolve(__dirname, '..')
  const js = fs.readFileSync(path.join(root, 'miniprogram/components/island-scene/index.js'), 'utf8')
  const resolver = fs.readFileSync(path.join(root, 'miniprogram/services/island-scene-resolver.js'), 'utf8')
  assert.doesNotMatch(js, /transaction|budget|repository|storage|Service/)
  assert.doesNotMatch(resolver, /transaction|budget|repository|storage/)
})

test('Production Renderer 不包含 Development Placeholder', () => {
  const root = path.resolve(__dirname, '..')
  const js = fs.readFileSync(path.join(root, 'miniprogram/pages/island/index.js'), 'utf8')
  const wxml = fs.readFileSync(path.join(root, 'miniprogram/components/island-scene/index.wxml'), 'utf8')
  assert.doesNotMatch(js, /showDebug|envVersion|Force/)
  assert.doesNotMatch(wxml, /placeholder|Development/)
})
