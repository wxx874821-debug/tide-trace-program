let sequence = 0

function randomHex(random) {
  return Math.floor(random() * 0x100000000).toString(16).padStart(8, '0')
}

function createId(prefix = 'id', dependencies = {}) {
  const now = dependencies.now || Date.now
  const random = dependencies.random || Math.random
  sequence = (sequence + 1) % 0x100000
  return `${prefix}_${now().toString(36)}_${sequence.toString(36)}_${randomHex(random)}${randomHex(random)}`
}

module.exports = { createId }

