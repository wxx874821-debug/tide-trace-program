function createMemoryStorage(initial = {}) {
  const data = { ...initial }
  return {
    getStorageSync(key) { return data[key] },
    setStorageSync(key, value) { data[key] = JSON.parse(JSON.stringify(value)) },
    removeStorageSync(key) { delete data[key] },
    snapshot() { return JSON.parse(JSON.stringify(data)) }
  }
}

module.exports = { createMemoryStorage }

