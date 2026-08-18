const { createId }=require('../utils/id')
const { REVIEW_SCHEMA_VERSION,REVIEW_TYPES }=require('../constants/review')
const { compare,narrative }=require('./review-narrative-service')
function createReviewService(repository,metricsService,islandStateRepository,dependencies={}){
 const now=dependencies.now||(()=>new Date())
 function generate(period,context={}){
  const existing=repository.getByPeriodKey(period.periodKey); if(existing)return existing
  const metrics=metricsService.calculate(period), previous=repository.getAll().filter(x=>x.type===period.type&&x.endDate<period.startDate).sort((a,b)=>b.endDate.localeCompare(a.endDate))[0]
  const monthKey=period.type===REVIEW_TYPES.MONTHLY?period.periodKey.slice(6):null
  const previousSnapshot=monthKey?repository.getSnapshots().filter(item=>item.yearMonth<monthKey).sort((a,b)=>b.yearMonth.localeCompare(a.yearMonth))[0]:null
  const comparison=compare(metrics,previous&&previous.metrics), before=context.before||(previousSnapshot?{artworkSelection:{artworkId:previousSnapshot.artworkId,version:previousSnapshot.artworkVersion,assetPath:previousSnapshot.assetPath}}:islandStateRepository.get()), islandAfter=context.after||islandStateRepository.get()
  const beforeArtwork=before&&before.artworkSelection||null,afterArtwork=islandAfter&&islandAfter.artworkSelection||null
  const traitChanges=Object.keys(metrics.lifeTraits||{}).reduce((result,key)=>{result[key]=Math.round(((metrics.lifeTraits[key]||0)-((previous&&previous.lifeTraits||{})[key]||0))*1000)/1000;return result},{})
  const comparableArtwork=beforeArtwork&&afterArtwork
  const islandChanged=Boolean(before&&islandAfter&&(comparableArtwork?beforeArtwork.artworkId!==afterArtwork.artworkId:before.sceneDefinitionHash!==islandAfter.sceneDefinitionHash))
  const review={id:createId('review'),...period,generatedAt:now().toISOString(),metrics,previousPeriodComparison:comparison,lifeTraits:metrics.lifeTraits,traitChanges,islandBefore:beforeArtwork,islandAfter:afterArtwork,islandChanged,narrative:'',readAt:null,schemaVersion:REVIEW_SCHEMA_VERSION}
  review.narrative=narrative(period.type,metrics,comparison,review.islandChanged)
  const saved=repository.save(review)
  if(period.type===REVIEW_TYPES.MONTHLY){const state=islandStateRepository.get(),art=state&&state.artworkSelection||{};repository.saveSnapshot({yearMonth:monthKey,formation:metrics.formation,lifeTraits:metrics.lifeTraits,dominantTrait:metrics.dominantTraits[0]||null,secondaryTrait:metrics.dominantTraits[1]||null,artworkId:art.artworkId||null,artworkVersion:art.version||null,assetPath:art.assetPath||'',visualDescriptor:state&&state.appliedDescriptor||null,sceneDescriptor:state&&state.appliedDescriptor||null,topCategories:metrics.topCategories,narrative:review.narrative,reviewId:saved.id,generatedAt:now().toISOString()})}
  return saved
 }
 return {generate,getAll:()=>repository.getAll().slice().sort((a,b)=>b.endDate.localeCompare(a.endDate)),getById:id=>repository.getById(id),markRead:id=>repository.markRead(id),getUnread:()=>repository.getUnread(),getSnapshots:()=>repository.getSnapshots(),getSnapshot:month=>repository.getSnapshot(month)}
}
module.exports={createReviewService}
