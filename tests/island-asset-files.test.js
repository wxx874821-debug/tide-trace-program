const test = require('node:test')
const assert = require('node:assert/strict')
const crypto = require('node:crypto')
const fs = require('node:fs')
const path = require('node:path')
const { ISLAND_ARTWORK_MANIFEST } = require('../miniprogram/constants/island-artworks')

const ROOT = path.resolve(__dirname, '..')
const MINI_PROGRAM = path.join(ROOT, 'miniprogram')

function readPngSize(buffer) {
  assert.deepEqual([...buffer.subarray(0,8)],[137,80,78,71,13,10,26,10])
  assert.equal(buffer.subarray(12,16).toString('ascii'),'IHDR')
  return {width:buffer.readUInt32BE(16),height:buffer.readUInt32BE(20)}
}

test('available 岛屿素材必须真实、可解析、4:3 且适合小程序包体', () => {
  const hashes = new Set()
  const available = ISLAND_ARTWORK_MANIFEST.filter(item => item.available)

  for (const item of available) {
    const relative = item.path.replace(/^\//, '')
    const file = path.join(MINI_PROGRAM, relative)
    assert.ok(file.startsWith(path.join(MINI_PROGRAM, 'assets', 'island', 'scenes')))
    assert.ok(fs.existsSync(file), `${item.id}: missing ${file}`)
    assert.equal(path.extname(file).toLowerCase(), '.png')

    const buffer = fs.readFileSync(file)
    assert.ok(buffer.length > 0, `${item.id}: empty file`)
    const { width, height } = readPngSize(buffer)
    assert.equal(width,800,`${item.id}: unexpected width`)
    assert.equal(height,600,`${item.id}: unexpected height`)
    assert.ok(Math.abs(width / height - 4 / 3) < 0.01, `${item.id}: not 4:3`)

    const hash = crypto.createHash('sha256').update(buffer).digest('hex')
    assert.equal(hashes.has(hash), false, `${item.id}: duplicate file content`)
    hashes.add(hash)
  }
})

test('参考素材与 Production Artwork 严格隔离', () => {
  for (const item of ISLAND_ARTWORK_MANIFEST) {
    assert.equal(item.path.includes('/docs/'), false)
    assert.equal(item.path.includes('reference-assets'), false)
  }
})

test('首批正式水彩素材按阶段和词条启用', () => {
  const availableIds = ISLAND_ARTWORK_MANIFEST.filter(item => item.available).map(item => item.id)
  assert.deepEqual(availableIds, [
    'stage0_tide_default_01',
    'stage1_trace_default_01',
    'stage2_shore_default_01',
    'stage3_quietness_01',
    'stage3_warmth_01',
    'stage3_home_01',
    'stage3_balanced_01'
  ])
})
