function createReviewRepository(rootStore) {
  return {
    getAll:()=>rootStore.read().data.reviews,
    getByPeriodKey(key){return this.getAll().find(item=>item.periodKey===key)||null},
    getById(id){return this.getAll().find(item=>item.id===id)||null},
    save(review){ if(this.getByPeriodKey(review.periodKey)) return this.getByPeriodKey(review.periodKey); rootStore.updateData(data=>({...data,reviews:[...data.reviews,review]})); return review },
    markRead(id){ let found=null; rootStore.updateData(data=>({...data,reviews:data.reviews.map(item=>item.id===id?(found={...item,readAt:item.readAt||new Date().toISOString()}):item)})); return found },
    getUnread(){return this.getAll().filter(item=>!item.readAt).sort((a,b)=>b.endDate.localeCompare(a.endDate))},
    getSnapshots:()=>rootStore.read().data.monthlyIslandSnapshots,
    getSnapshot(month){return this.getSnapshots().find(item=>item.yearMonth===month)||null},
    saveSnapshot(snapshot){ const existing=this.getSnapshots().find(item=>item.yearMonth===snapshot.yearMonth); if(existing)return existing; rootStore.updateData(data=>({...data,monthlyIslandSnapshots:[...data.monthlyIslandSnapshots,snapshot]})); return snapshot },
    getAnchor(){return rootStore.read().data.metadata.reviewAnchorDate},
    setAnchor(value){rootStore.updateData(data=>({...data,metadata:{...data.metadata,reviewAnchorDate:data.metadata.reviewAnchorDate||value}}));return this.getAnchor()},
    markCatchUp(value){rootStore.updateData(data=>({...data,metadata:{...data.metadata,lastReviewCatchUpAt:value}}))}
  }
}
module.exports={createReviewRepository}
