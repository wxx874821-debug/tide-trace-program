const { ISLAND_ASSET_MANIFEST } = require('../constants/island-assets')
const LAYERS = ['background','water','terrain','vegetation','structures','paths','props','characters','effects','foreground']

function emptyDefinition(stage, mode) {
  const definition = { stage, mode, seed: 'tide-trace-v1', motion: { water: 'slow', vegetation: 'subtle', effects: 'slow' } }
  LAYERS.forEach(layer => { definition[layer] = [] })
  definition.resolvedAssets = []
  definition.missingAssets = []
  return definition
}

function desiredIds(descriptor, mode) {
  if (mode === 'preview') return ['preview_tide_shore_01']
  const ids = ['world_sky_watercolor_01','world_water_calm_01','ambience_tide_soft_01','foreground_watercolor_01']
  if (descriptor.stage === 'trace') ids.push('world_tide_trace_01')
  if (descriptor.stage === 'shore') ids.push('world_sandbar_01','nature_grass_sparse_01','nature_rocks_01','nature_vegetation_sparse_01')
  if (descriptor.stage === 'islet') ids.push('world_terrain_early_01', descriptor.vegetationDensity >= 0.5 ? 'nature_grass_soft_01' : 'nature_grass_sparse_01', descriptor.vegetationDensity >= 0.5 ? 'nature_vegetation_soft_01' : 'nature_vegetation_sparse_01','nature_rocks_01')
  if (descriptor.stage === 'settled' || descriptor.stage === 'lived_in') {
    ids.push('terrain_settled_01', descriptor.vegetationDensity >= 1 ? 'vegetation_lush_01' : descriptor.vegetationDensity >= 0.5 ? 'vegetation_soft_01' : 'vegetation_sparse_01', 'foreground_grass_01')
    if (descriptor.settlementDensity >= 0.5) ids.push('structure_life_01')
  }
  if (descriptor.pathPresence && descriptor.stage === 'islet') ids.push('life_path_early_01')
  else if (descriptor.pathPresence) ids.push('path_soft_01')
  if (descriptor.warmLightLevel >= 0.5 && descriptor.settlementDensity >= 0.5) ids.push('props_warm_light_01')
  if (descriptor.ambientActivity >= 0.5) ids.push('effects_ambient_01')
  return ids
}

function resolveIslandScene(descriptor, options = {}) {
  const mode = options.mode === 'preview' ? 'preview' : 'full'
  const manifest = options.manifest || ISLAND_ASSET_MANIFEST
  const definition = emptyDefinition(descriptor.stage, mode)
  desiredIds(descriptor, mode).forEach(id => {
    const asset = manifest.find(item => item.id === id)
    if (!asset || !asset.available) { definition.missingAssets.push(id); return }
    const item = { id: asset.id, path: asset.path, layer: asset.layer, anchor: asset.anchor, motion: asset.tags.includes('ambient') }
    if (mode === 'preview') definition.foreground.push(item)
    else definition[asset.layer].push(item)
    definition.resolvedAssets.push(item)
  })
  definition.renderLayers = LAYERS.reduce((result, layer) => result.concat(definition[layer]), [])
  definition.hasArtwork = definition.resolvedAssets.length > 0
  return definition
}

module.exports = { LAYERS, resolveIslandScene, desiredIds }
