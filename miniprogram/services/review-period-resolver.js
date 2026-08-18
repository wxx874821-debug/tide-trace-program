const { formatDate, parseDate, getMonthKey, shiftMonth, daysInMonth } = require('../utils/date')
const { REVIEW_TYPES } = require('../constants/review')

const dayMs = 86400000
function addDays(value, days) { const d=parseDate(value); return new Date(d.getFullYear(),d.getMonth(),d.getDate()+days,12) }
function period(type,start,end,key,label) { return { type,startDate:formatDate(start),endDate:formatDate(end),periodKey:key,label } }
function resolveThreeDayPeriods(anchorDate, now=new Date()) {
  if (!anchorDate) return []
  const anchor=parseDate(anchorDate), today=new Date(now.getFullYear(),now.getMonth(),now.getDate(),12), result=[]
  for(let start=anchor; ; start=addDays(start,3)) { const end=addDays(start,2); if(end>=today) break; result.push(period(REVIEW_TYPES.THREE_DAY,start,end,`threeDay:${formatDate(start)}:${formatDate(end)}`,'三日潮笺')) }
  return result
}
function resolveMonthlyPeriods(anchorDate, now=new Date()) {
  if(!anchorDate) return []; const first=getMonthKey(parseDate(anchorDate)), current=getMonthKey(now), result=[]
  for(let key=first; key<current; key=shiftMonth(key,1)) { const d=new Date(`${key}-01T12:00:00`); result.push(period(REVIEW_TYPES.MONTHLY,d,new Date(d.getFullYear(),d.getMonth(),daysInMonth(key),12),`month:${key}`,`${d.getFullYear()}年${d.getMonth()+1}月`)) }
  return result
}
function resolveHalfYearPeriods(anchorDate, now=new Date()) {
  if(!anchorDate) return []; const a=parseDate(anchorDate), result=[]
  for(let y=a.getFullYear(); y<=now.getFullYear(); y+=1) for(const half of [1,2]) { const start=new Date(y,half===1?0:6,1,12), end=new Date(y,half===1?6:12,0,12); if(start<a || end>=new Date(now.getFullYear(),now.getMonth(),now.getDate(),12)) continue; result.push(period(REVIEW_TYPES.HALF_YEAR,start,end,`halfYear:${y}-H${half}`,`${y} H${half}`)) }
  return result
}
function resolveYearlyPeriods(anchorDate, now=new Date()) {
  if(!anchorDate) return []; const a=parseDate(anchorDate), result=[]
  for(let y=a.getFullYear(); y<now.getFullYear(); y+=1) { const start=new Date(y,0,1,12),end=new Date(y,11,31,12); if(start<a) continue; result.push(period(REVIEW_TYPES.YEARLY,start,end,`year:${y}`,String(y))) }
  return result
}
function resolveCompletedPeriods(anchorDate,now=new Date()) { return [...resolveThreeDayPeriods(anchorDate,now),...resolveMonthlyPeriods(anchorDate,now),...resolveHalfYearPeriods(anchorDate,now),...resolveYearlyPeriods(anchorDate,now)].sort((a,b)=>a.endDate.localeCompare(b.endDate)||a.type.localeCompare(b.type)) }
module.exports={ addDays,resolveThreeDayPeriods,resolveMonthlyPeriods,resolveHalfYearPeriods,resolveYearlyPeriods,resolveCompletedPeriods }
