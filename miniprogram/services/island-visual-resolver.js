const band = value => value < .33 ? 0 : value < .66 ? .5 : 1
function resolveIslandVisual(profile) {
  const traits = profile.lifeTraits || { quietness: profile.stability, exploration: profile.diversity, warmth: profile.continuity, growth: profile.diversity, mobility: profile.rhythm, home: profile.stability }
  return {
    version: 2, stage: profile.formationStage || profile.stage,
    vegetationDensity: band(traits.growth * .65 + traits.quietness * .35), pathPresence: profile.maturity >= .32,
    warmLightLevel: band(traits.warmth), settlementDensity: band(profile.maturity * .65 + traits.home * .35), ambientActivity: band(traits.mobility * .6 + profile.rhythm * .4),
    openness: band(traits.exploration * .55 + traits.mobility * .45), compositionOrder: band(profile.lifeSignals ? profile.lifeSignals.budgetRhythm : 0),
    traitValues: { ...traits }, traitBands: Object.keys(traits).reduce((result, key) => { result[key] = band(traits[key]); return result }, {}), dominantTraits: profile.dominantTraits || [], sceneMood: traits.quietness >= .66 ? 'steady' : traits.exploration >= .66 ? 'changing' : 'tidal',
    explanation: { formation: `由 ${profile.historyDepth} 天历史、${profile.activeDays} 个记录日形成。`, continuity: `最近 30 天的生活记录形成了连续的时间痕迹。`, traits: `长期生活气质以 ${(profile.dominantTraits || []).join('、') || '尚在形成'} 为主。` }
  }
}
module.exports = { resolveIslandVisual, band }
