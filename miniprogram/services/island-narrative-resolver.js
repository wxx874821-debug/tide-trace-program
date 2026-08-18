function resolveIslandNarrative(profile) {
  const traces = []
  if (profile.continuity >= 0.66) traces.push('最近的生活，持续留下了清晰的痕迹。')
  else if (profile.activeDays) traces.push('有些日子，已经留在岛上了。')
  if (profile.dominantLifeAreas.length >= 2) traces.push(`${profile.dominantLifeAreas[0].categoryName}和${profile.dominantLifeAreas[1].categoryName}，是最近常出现的两个部分。`)
  else if (profile.dominantLifeAreas.length === 1) traces.push(`${profile.dominantLifeAreas[0].categoryName}，是最近常出现的生活部分。`)
  if (profile.effectiveMonths >= 2) traces.push('不止一个月的生活，正在这里慢慢相连。')
  return traces.slice(0, 3)
}
module.exports = { resolveIslandNarrative }
