const test = require('node:test')
const assert = require('node:assert/strict')
const { createId } = require('../miniprogram/utils/id')

test('ID 带业务前缀且同毫秒内保持唯一', () => {
  const dependencies = { now: () => 1000, random: () => 0.5 }
  const ids = new Set(Array.from({ length: 500 }, () => createId('txn', dependencies)))
  assert.equal(ids.size, 500)
  for (const id of ids) assert.match(id, /^txn_[a-z0-9]+_[a-z0-9]+_[a-f0-9]{16}$/)
})

