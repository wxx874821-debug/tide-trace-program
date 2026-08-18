Component({
  data: {
    keys: ['1', '2', '3', '4', '5', '6', '7', '8', '9', '.', '0', 'delete']
  },
  methods: {
    handleKey(event) {
      this.triggerEvent('key', { key: event.currentTarget.dataset.key })
    }
  }
})
