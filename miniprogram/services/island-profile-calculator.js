const { calculateLifeSignals, normalizedEntropy, coefficientStability } = require('./life-signal-calculator')

const clamp = value => Math.max(0, Math.min(1, Number.isFinite(value) ? value : 0))
const round = value => Math.round(clamp(value) * 1000) / 1000
const presence = (signals, names) => clamp(names.reduce((sum, name) => sum + (signals.categoryDistribution[name] || 0), 0) * 2.2)
const AREA_BY_NAME = Object.freeze({ '餐饮':'food','交通':'mobility','学习':'learning','旅行':'travel','健康':'health','医疗':'health','住房':'home','娱乐':'leisure','数码':'digital','购物':'shopping' })

function resolveStage(profile) {
  if (!profile.activeDays) return 'trace'
  const formation = profile.formation ? profile.formation.score : profile.maturity
  if (formation < .12) return 'shore'
  if (formation < .32) return 'islet'
  if (formation < .62) return 'settled'
  return 'lived_in'
}

function calculateTraits(signals) {
  const stable = signals.expenseStability, continuity = signals.recordingContinuity
  const quietness = round(.2 + presence(signals, ['学习','住房']) * .4 + stable * .2 + continuity * .2)
  const exploration = round(.2 + presence(signals, ['旅行','娱乐']) * .4 + signals.categoryDiversity * .2 + signals.recentVsHistoricalChange * .2)
  const warmth = round(.25 + presence(signals, ['餐饮','住房']) * .35 + continuity * .25 + signals.historicalConsistency * .15)
  const growth = round(.2 + presence(signals, ['学习','健康','医疗']) * .4 + continuity * .25 + Math.min(signals.activeMonths / 6, 1) * .15)
  const mobility = round(.2 + presence(signals, ['交通','旅行']) * .45 + signals.recordingRhythm * .2 + signals.activityVariation * .15)
  const home = round(.2 + presence(signals, ['住房','餐饮']) * .4 + stable * .25 + (1 - signals.activityVariation) * .15)
  return { quietness, exploration, warmth, growth, mobility, home }
}

function calculateFormation(signals) {
  const score = round(Math.min(signals.historyDepth / 180, 1) * .45 + Math.min(signals.activeDays / 90, 1) * .3 + Math.min(signals.activeWeeks / 20, 1) * .15 + Math.min(signals.activeMonths / 6, 1) * .1)
  return { score, historyDepth: signals.historyDepth, activeDays: signals.activeDays, activeWeeks: signals.activeWeeks, activeMonths: signals.activeMonths, continuity: round(signals.recordingContinuity) }
}

function calculateIslandProfile(snapshot, now = new Date(), budgets = []) {
  const signals = calculateLifeSignals(snapshot, now, budgets)
  const formation = calculateFormation(signals)
  const lifeTraits = calculateTraits(signals)
  const dominantTraits = Object.keys(lifeTraits).sort((a, b) => lifeTraits[b] - lifeTraits[a]).slice(0, 3)
  const categoryEntries = Object.entries(signals.categoryDistribution).sort((a,b) => b[1]-a[1]).slice(0,3)
  const profile = {
    version: 2, formation, lifeSignals: signals, lifeTraits, dominantTraits,
    maturity: formation.score, continuity: round(signals.recordingContinuity), diversity: round(signals.categoryDiversity), stability: round(signals.expenseStability * .8 + signals.budgetRhythm * .2), rhythm: round(signals.recordingRhythm), balance: round(1 - Math.abs(signals.incomeExpenseStructure.incomeFrequency - signals.incomeExpenseStructure.expenseFrequency)),
    dominantLifeAreas: categoryEntries.map(([name, share], index) => ({ area: AREA_BY_NAME[name] || 'other', categoryId: `area-${index}`, categoryName: name, share: round(share) })),
    activeDays: signals.activeDays, historyDepth: signals.historyDepth, transactionCount: (snapshot.transactions || []).length, effectiveMonths: signals.activeMonths,
    evidence: { recentRecordingDays: Math.round(signals.recordingContinuity * 30), recentActiveMonths: Math.min(3, signals.activeMonths), spendingStability: round(signals.expenseStability), budgetConsistency: round(signals.budgetRhythm) }
  }
  return { ...profile, stage: resolveStage(profile), formationStage: resolveStage(profile), isInsufficient: signals.activeDays < 3 }
}
module.exports = { calculateIslandProfile, calculateFormation, calculateTraits, resolveStage, normalizedEntropy, coefficientStability }
