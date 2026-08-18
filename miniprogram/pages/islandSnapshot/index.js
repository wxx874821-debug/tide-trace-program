const {resolveHistoricalArtwork}=require('../../services/historical-artwork-resolver')
const {TRAIT_LABELS}=require('../../services/review-experience-service')
Page({
 data:{exists:false,snapshot:null},
 onLoad(options){
  const snapshot=getApp().services.reviewService.getSnapshot(options.month)
  if(!snapshot)return
  const traits=Object.entries(snapshot.lifeTraits||{}).map(([key,value])=>({key,label:TRAIT_LABELS[key]||key,width:Math.round(value*100)}))
  this.setData({exists:true,snapshot:{...snapshot,title:`${snapshot.yearMonth.slice(0,4)}年${Number(snapshot.yearMonth.slice(5))}月`,artwork:resolveHistoricalArtwork(snapshot),traits}})
 },
 openReview(){if(this.data.snapshot.reviewId)wx.navigateTo({url:`/pages/reviewDetail/index?id=${this.data.snapshot.reviewId}`})}
})
