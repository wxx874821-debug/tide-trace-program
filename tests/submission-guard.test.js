const test = require('node:test')
const assert = require('node:assert/strict')
const { createSubmissionGuard } = require('../miniprogram/utils/submission-guard')

test('提交执行期间拒绝第二次提交', () => {
  const guard = createSubmissionGuard()
  let nested
  const first = guard.run(() => {
    nested = guard.run(() => 'duplicate')
    return 'saved'
  })
  assert.deepEqual(first, { accepted: true, value: 'saved' })
  assert.deepEqual(nested, { accepted: false })
  assert.equal(guard.isSubmitting(), false)
})

