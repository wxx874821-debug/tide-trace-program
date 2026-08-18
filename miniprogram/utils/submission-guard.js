function createSubmissionGuard() {
  let submitting = false
  return {
    isSubmitting: () => submitting,
    run(action) {
      if (submitting) return { accepted: false }
      submitting = true
      try {
        return { accepted: true, value: action() }
      } finally {
        submitting = false
      }
    }
  }
}

module.exports = { createSubmissionGuard }

