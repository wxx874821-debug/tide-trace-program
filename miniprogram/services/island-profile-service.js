const { calculateIslandProfile } = require('./island-profile-calculator')
const { resolveIslandVisual } = require('./island-visual-resolver')
const { resolveIslandScene } = require('./island-scene-resolver')
const { resolveIslandNarrative } = require('./island-narrative-resolver')

function createIslandProfileService(transactionService, budgetService) {
  return { getCandidate(now = new Date()) { const profile = calculateIslandProfile(transactionService.getDomainSnapshot(), now, budgetService.getAll()); const visual = resolveIslandVisual(profile); return { month: null, snapshot: null, profile, visual, scene: resolveIslandScene(visual), preview: resolveIslandScene(visual, { mode: 'preview' }), traces: resolveIslandNarrative(profile) } }, getCurrent(now) { return this.getCandidate(now) } }
}
module.exports = { createIslandProfileService }
