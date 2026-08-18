const { STORAGE_KEYS } = require('../constants/storage')
const { ERROR_CODES } = require('../constants/errors')
const { AppError } = require('../utils/app-error')

function resolveStorageApi(storageApi) {
  if (storageApi) return storageApi
  if (typeof wx !== 'undefined') return wx
  throw new AppError(ERROR_CODES.STORAGE_ERROR, '当前环境没有可用的 Storage API')
}

function createStorageAdapter(storageApi) {
  const api = resolveStorageApi(storageApi)
  return {
    readRoot() {
      try {
        return api.getStorageSync(STORAGE_KEYS.ROOT)
      } catch (cause) {
        throw new AppError(ERROR_CODES.STORAGE_ERROR, '读取本地数据失败', { cause })
      }
    },
    writeRoot(root) {
      try {
        api.setStorageSync(STORAGE_KEYS.ROOT, root)
      } catch (cause) {
        throw new AppError(ERROR_CODES.STORAGE_ERROR, '保存本地数据失败', { cause })
      }
    },
    removeRoot() {
      try {
        api.removeStorageSync(STORAGE_KEYS.ROOT)
      } catch (cause) {
        throw new AppError(ERROR_CODES.STORAGE_ERROR, '删除本地数据失败', { cause })
      }
    }
  }
}

module.exports = { createStorageAdapter }

