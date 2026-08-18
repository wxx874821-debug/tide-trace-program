const CHANGE_LEVELS = Object.freeze({ NONE:'NONE', SUBTLE:'SUBTLE', STRUCTURAL:'STRUCTURAL' })
const STAGES = ['trace','shore','islet','settled','lived_in']
function monotonicStage(previous, candidate) { return STAGES[Math.max(STAGES.indexOf(previous), STAGES.indexOf(candidate))] || candidate }
function hysteresisBand(value, previous) {
  if (previous === 0) return value >= .38 ? .5 : 0
  if (previous === .5) return value < .28 ? 0 : value >= .71 ? 1 : .5
  return value < .61 ? .5 : 1
}
function stabilizeDescriptor(candidate, profile, previous) {
  if (!previous) return candidate
  const traitBands = Object.keys(profile.lifeTraits).reduce((result, key) => { result[key] = hysteresisBand(profile.lifeTraits[key], previous.traitBands[key] === undefined ? candidate.traitBands[key] : previous.traitBands[key]); return result }, {})
  return { ...candidate, stage: monotonicStage(previous.stage, candidate.stage), traitBands }
}
function detectIslandChange(previous, candidate) {
  if (!previous) return CHANGE_LEVELS.STRUCTURAL
  if (previous.stage !== candidate.stage || previous.pathPresence !== candidate.pathPresence || previous.settlementDensity !== candidate.settlementDensity) return CHANGE_LEVELS.STRUCTURAL
  const keys = ['vegetationDensity','warmLightLevel','ambientActivity','openness','compositionOrder']
  const traitChanges = Object.keys(candidate.traitBands || {}).filter(key => (previous.traitBands || {})[key] !== candidate.traitBands[key]).length
  return keys.some(key => previous[key] !== candidate[key]) || traitChanges ? CHANGE_LEVELS.SUBTLE : CHANGE_LEVELS.NONE
}
module.exports = { CHANGE_LEVELS, STAGES, monotonicStage, hysteresisBand, stabilizeDescriptor, detectIslandChange }
