const { ERROR_CODES } = require('../constants/errors')
const { AppError } = require('../utils/app-error')
const { createEmptyRoot, isValidRoot } = require('./schema')
const { migrateRoot } = require('./migrations')

function clone(value) {
  return JSON.parse(JSON.stringify(value))
}

function createRootStore(adapter) {
  function initialize() {
    const stored = adapter.readRoot()
    if (stored === '' || stored === undefined || stored === null) {
      const root = createEmptyRoot()
      adapter.writeRoot(root)
      return clone(root)
    }
    const migrated = migrateRoot(stored)
    if (!isValidRoot(migrated)) throw new AppError(ERROR_CODES.DATA_CORRUPTED, '本地数据结构已损坏')
    if (migrated.schemaVersion !== stored.schemaVersion) adapter.writeRoot(migrated)
    return clone(migrated)
  }

  function read() {
    const root = adapter.readRoot()
    if (!isValidRoot(root)) throw new AppError(ERROR_CODES.DATA_CORRUPTED, '本地数据结构已损坏')
    return clone(root)
  }

  function updateData(updater) {
    const root = read()
    const nextData = updater(clone(root.data))
    const nextRoot = { schemaVersion: root.schemaVersion, data: nextData }
    if (!isValidRoot(nextRoot)) throw new AppError(ERROR_CODES.DATA_CORRUPTED, '拒绝写入无效数据结构')
    adapter.writeRoot(nextRoot)
    return clone(nextRoot)
  }

  return { initialize, read, updateData }
}

module.exports = { createRootStore }

