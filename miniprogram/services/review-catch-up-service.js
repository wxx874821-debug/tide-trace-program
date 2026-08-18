const { formatDate }=require('../utils/date')
const { resolveCompletedPeriods }=require('./review-period-resolver')
const { REVIEW_TYPES }=require('../constants/review')
function createReviewCatchUpService(repository,reviewService,transactionService,islandEvolution,dependencies={}){
 const clock=dependencies.clock||(()=>new Date()),limit=dependencies.reviewCatchUpLimit||4,defer=dependencies.setTimeout||setTimeout
 let scheduled=false
 function ensureAnchor(){const current=repository.getAnchor();if(current)return current;const tx=transactionService.getAll().slice().sort((a,b)=>new Date(a.date)-new Date(b.date));return tx.length?repository.setAnchor(formatDate(tx[0].date)):null}
 function catchUp(now=clock()){
  const anchor=ensureAnchor();if(!anchor)return {generated:[],remaining:0}
  const missing=resolveCompletedPeriods(anchor,now).filter(p=>!repository.getByPeriodKey(p.periodKey)),batch=missing.slice(0,limit),generated=[]
  batch.forEach(period=>{let context={};if(period.type===REVIEW_TYPES.THREE_DAY&&islandEvolution.applyThreeDayBoundary){context.before=islandEvolution.ensureCurrent(new Date(`${period.endDate}T23:59:59`)).dailyState;context.after=islandEvolution.applyThreeDayBoundary(new Date(`${period.endDate}T23:59:59`))}generated.push(reviewService.generate(period,context))})
  const remaining=Math.max(0,missing.length-batch.length);repository.markCatchUp(now.toISOString())
  if(remaining&&!scheduled){scheduled=true;defer(()=>{scheduled=false;catchUp(clock())},0)}
  return {generated,remaining}
 }
 return {ensureAnchor,catchUp}
}
module.exports={createReviewCatchUpService}
