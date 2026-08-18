Page({
  data:{review:null,exists:false},
  onLoad(options){
    const services=getApp().services
    const review=services.reviewExperienceService.build(options.id)
    if(!review)return
    services.reviewService.markRead(review.id)
    this.setData({exists:true,review})
  }
})
