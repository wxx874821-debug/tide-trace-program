const { ISLAND_ARTWORK_MANIFEST, TRAITS } = require('../constants/island-artworks')
const STAGE_NUMBER = Object.freeze({ trace:0, shore:1, islet:2, settled:3, lived_in:4 })
const STAGE_KEY = Object.freeze(['trace','shore','islet','settled','lived_in'])

function resolveArchetype(descriptor) {
  if (STAGE_NUMBER[descriptor.stage] < 3) return { dominantTrait:'default', secondaryTrait:null, visualArchetype:'default' }
  const values = TRAITS.map(trait => ({ trait, value: Number((descriptor.traitValues || {})[trait] ?? (descriptor.traitBands || {})[trait] ?? 0) })).sort((a,b) => b.value-a.value || a.trait.localeCompare(b.trait))
  const first=values[0], second=values[1]
  const allMiddle=values.every(item => item.value >= .38 && item.value <= .62)
  const balanced=allMiddle || !first || first.value < .5 || first.value-second.value < .12
  return { dominantTrait:first ? first.trait : null, secondaryTrait:second ? second.trait : null, visualArchetype:balanced ? 'balanced' : first.trait }
}

function select(manifest, stage, trait) { return manifest.find(item => item.stage===stage && item.trait===trait) }
function firstAvailable(items) { return items.find(item => item && item.available) || null }
function resolveIslandArtwork(dailyState, descriptor, options={}) {
  const manifest=options.manifest || ISLAND_ARTWORK_MANIFEST
  const stage=options.forceStage === undefined ? STAGE_NUMBER[(dailyState && dailyState.formationStage) || descriptor.stage] : Number(options.forceStage)
  const archetype=resolveArchetype(descriptor)
  const requestedTrait=stage < 3 ? 'default' : options.forceTrait || archetype.visualArchetype
  const exact=select(manifest,stage,requestedTrait)
  const balanced=stage>=3 ? select(manifest,stage,'balanced') : null
  const fallback=select(manifest,stage,'default')
  const previousBalanced=[]
  for(let previous=stage-1;previous>=0;previous-=1) previousBalanced.push(select(manifest,previous,previous>=3?'balanced':'default'))
  const base=select(manifest,2,'default') || select(manifest,1,'default') || select(manifest,0,'default')
  const chosen=firstAvailable([exact,balanced,fallback,...previousBalanced,base]) || exact || balanced || fallback || null
  const imageFallback=firstAvailable([...previousBalanced,base].filter(item=>item!==chosen))
  let fallbackReason=null
  if (!chosen) fallbackReason='manifest-missing'
  else if (!chosen.available) fallbackReason='asset-unavailable'
  else if (chosen!==exact) {
    if(chosen===balanced) fallbackReason='balanced-fallback'
    else if(chosen===fallback) fallbackReason='default-fallback'
    else if(previousBalanced.includes(chosen)) fallbackReason='previous-stage-fallback'
    else fallbackReason='base-island-fallback'
  }
  return { artworkId:chosen ? chosen.id : null, assetPath:chosen && chosen.available ? chosen.path : '', available:Boolean(chosen&&chosen.available), fallbackArtworkId:imageFallback ? imageFallback.id : null, fallbackAssetPath:imageFallback ? imageFallback.path : '', stage, stageKey:STAGE_KEY[stage], trait:requestedTrait, dominantTrait:archetype.dominantTrait, secondaryTrait:archetype.secondaryTrait, visualArchetype:requestedTrait, fallbackReason, version:chosen ? chosen.version : null, aspectRatio:chosen ? chosen.aspectRatio : '4:3', visualStyle:chosen ? chosen.visualStyle : 'watercolor-storybook' }
}
function isCurrentArtworkSelection(selection, manifest=ISLAND_ARTWORK_MANIFEST) {
  if(!selection || !selection.available || !selection.artworkId || !selection.assetPath) return false
  const current=manifest.find(item=>item.id===selection.artworkId)
  return Boolean(current&&current.available&&current.path===selection.assetPath&&current.version===selection.version)
}
module.exports = { STAGE_NUMBER, STAGE_KEY, resolveArchetype, resolveIslandArtwork, isCurrentArtworkSelection }
