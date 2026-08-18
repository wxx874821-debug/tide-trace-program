const STAGE_COPY = Object.freeze({
  trace: { caption: '岛还在潮水里。', title: '一些痕迹正在留下', copy: '继续自然地记录生活，岸线会在时间里慢慢出现。' },
  shore: { caption: '岸线正在出现。', title: '潮水记住了来过的日子', copy: '少量而真实的记录，正在形成岛最初的轮廓。' },
  islet: { caption: '一座小岛渐渐清晰。', title: '生活开始有了形状', copy: '持续的时间与不同生活领域，让这里不再只是海面。' },
  settled: { caption: '这里开始有了生活的模样。', title: '日子正在岛上安顿下来', copy: '长期留下的生活节奏，让路径和灯光有了出现的理由。' },
  lived_in: { caption: '岛上已经留下许多生活痕迹。', title: '时间在这里住了下来', copy: '这不是消费换来的繁荣，而是长久生活留下的档案。' }
})

Page({
  data: { status: 'loading', profile: null, visual: null, scene: null, artworkSelection: null, traces: [], sceneCopy: STAGE_COPY.trace, motionEnabled: true, memoryCount:0, recentIslandChange:null },
  onShow() { if (!this.unsubscribeIsland) this.unsubscribeIsland = getApp().services.islandDailyEvolutionService.subscribe(() => this.loadIsland()); this.loadIsland() },
  onHide() { if (this.unsubscribeIsland) this.unsubscribeIsland(); this.unsubscribeIsland = null },
  onUnload() { if (this.unsubscribeIsland) this.unsubscribeIsland() },
  loadIsland() {
    try {
      const result = getApp().services.islandDailyEvolutionService.ensureCurrent(new Date())
      const reviewService=getApp().services.reviewService
      const snapshots=reviewService.getSnapshots(),recentIslandChange=reviewService.getAll().find(item=>item.islandChanged)||null
      this.setData({ status: 'ready', profile: result.profile, visual: result.visual, scene: result.scene, artworkSelection: result.artworkSelection, traces: result.traces, sceneCopy: STAGE_COPY[result.visual.stage], memoryCount:snapshots.length, recentIslandChange })
    } catch (error) { console.error('岛屿状态加载失败', error); this.setData({ status: 'error' }) }
  },
  openMemory(){wx.navigateTo({url:'/pages/islandMemory/index'})}
})
