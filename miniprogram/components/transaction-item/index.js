Component({
  properties: {
    transaction: { type: Object, value: {} }
  },
  methods: {
    handleTap() {
      this.triggerEvent('select', { id: this.properties.transaction.id })
    }
  }
})
