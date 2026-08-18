Component({
  data: { artworkFailed: false, activeArtworkId: null, activeAssetPath: '', fallbackAttempted: false },
  properties: {
    scene: { type: Object, value: null },
    artwork: { type: Object, value: null, observer(value) { this.setData({ artworkFailed: false, activeArtworkId: value && value.artworkId, activeAssetPath: value && value.assetPath || '', fallbackAttempted: false }) } },
    compact: { type: Boolean, value: false },
    motionEnabled: { type: Boolean, value: true }
  },
  methods: {
    isDevelopment() {
      try { return wx.getAccountInfoSync().miniProgram.envVersion !== 'release' } catch (_) { return false }
    },
    handleArtworkLoad() {
      if (this.isDevelopment()) console.info('[IslandArtworkLoaded]', { artworkId: this.data.activeArtworkId, assetPath: this.data.activeAssetPath })
    },
    handleArtworkError(event) {
      if (this.isDevelopment()) console.warn('[IslandArtworkLoadError]', { artworkId: this.data.activeArtworkId, assetPath: this.data.activeAssetPath, formationStage: this.data.scene && this.data.scene.stage, dominantTrait: this.data.artwork && this.data.artwork.dominantTrait, error: event.detail && event.detail.errMsg })
      const fallbackPath=this.data.artwork && this.data.artwork.fallbackAssetPath
      if(!this.data.fallbackAttempted && fallbackPath && fallbackPath!==this.data.activeAssetPath) {
        this.setData({ activeArtworkId:this.data.artwork.fallbackArtworkId, activeAssetPath:fallbackPath, fallbackAttempted:true })
        return
      }
      this.setData({ artworkFailed: true })
      this.triggerEvent('artworkerror', { artworkId: this.data.artwork && this.data.artwork.artworkId, assetPath: this.data.artwork && this.data.artwork.assetPath })
    }
  }
})
