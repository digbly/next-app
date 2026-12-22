import bcrypt from 'bcryptjs'
import { describe, expect, it } from 'vitest'

import { passwordError, verifyPassword } from '@/lib/password'

describe('passwordError', () => {
  it('rejects short passwords', () => {
    expect(passwordError('short')).toMatch(/at least 8/)
  })

  it('rejects passwords over the bcrypt limit', () => {
    expect(passwordError('a'.repeat(73))).toMatch(/at most 72/)
  })

  it('accepts a valid password', () => {
    expect(passwordError('correct horse')).toBeNull()
  })
})

describe('verifyPassword', () => {
  it('matches the original password only', async () => {
    const hash = await bcrypt.hash('s3cret-pass', 4)
    await expect(verifyPassword('s3cret-pass', hash)).resolves.toBe(true)
    await expect(verifyPassword('wrong-pass', hash)).resolves.toBe(false)
  })
})
