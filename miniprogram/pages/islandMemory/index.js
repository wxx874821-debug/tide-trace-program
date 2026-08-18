const {resolveArtworkThumbnail}=require('../../services/historical-artwork-resolver')
Page({
 data:{years:[],empty:true},
 onShow(){
  const snapshots=getApp().services.reviewService.getSnapshots().slice().sort((a,b)=>b.yearMonth.localeCompare(a.yearMonth))
  const groups={}
  snapshots.forEach(snapshot=>{const year=snapshot.yearMonth.slice(0,4);if(!groups[year])groups[year]=[];groups[year].push({...snapshot,monthLabel:`${Number(snapshot.yearMonth.slice(5))}月`,artwork:resolveArtworkThumbnail(snapshot)})})
  const years=Object.keys(groups).sort((a,b)=>b.localeCompare(a)).map(year=>({year,items:groups[year]}))
  this.setData({years,empty:!years.length})
 },
 openSnapshot(event){wx.navigateTo({url:`/pages/islandSnapshot/index?month=${event.currentTarget.dataset.month}`})}
})
