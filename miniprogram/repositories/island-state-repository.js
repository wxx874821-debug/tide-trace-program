function createIslandStateRepository(rootStore) {
  return {
    get() { return rootStore.read().data.islandDailyState },
    getIdentitySeed() { return rootStore.read().data.metadata.islandIdentitySeed },
    save(state, identitySeed) {
      rootStore.updateData(data => ({ ...data, islandDailyState: state, metadata: { ...data.metadata, islandIdentitySeed: identitySeed || data.metadata.islandIdentitySeed } }))
      return state
    }
  }
}
module.exports = { createIslandStateRepository }
