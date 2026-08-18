Component({
  properties: {
    categories: { type: Array, value: [] },
    selectedId: { type: String, value: '' }
  },
  methods: {
    handleSelect(event) {
      this.triggerEvent('select', { id: event.currentTarget.dataset.id })
    }
  }
})
