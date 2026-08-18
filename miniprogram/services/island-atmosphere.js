const { getTodayKey } = require('../utils/date')
function resolveSeason(date = new Date(), hemisphere = 'north') {
  const month = date.getMonth() + 1
  const north = month >= 3 && month <= 5 ? 'spring' : month <= 8 && month >= 6 ? 'summer' : month <= 11 && month >= 9 ? 'autumn' : 'winter'
  if (hemisphere !== 'south') return north
  return { spring:'autumn', summer:'winter', autumn:'spring', winter:'summer' }[north]
}
function resolveDayPeriod(date = new Date()) { const hour = date.getHours(); return hour < 6 ? 'night' : hour < 11 ? 'morning' : hour < 17 ? 'day' : hour < 21 ? 'evening' : 'night' }
function resolveAtmosphere(date = new Date(), options = {}) { return { localDay: getTodayKey(date), season: resolveSeason(date, options.hemisphere), dayPeriod: resolveDayPeriod(date), weather: null } }
module.exports = { resolveSeason, resolveDayPeriod, resolveAtmosphere }
