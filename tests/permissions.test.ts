import { describe, expect, it } from 'vitest'

import {
  banUserError,
  changeRoleError,
  deleteUserError,
  isRole,
} from '@/lib/permissions'

const admin = { id: 'admin-1', role: 'ADMIN' }
const secondAdmin = { id: 'admin-2', role: 'ADMIN' }
const member = { id: 'user-1', role: 'USER' }

describe('deleteUserError', () => {
  it('blocks deleting your own account', () => {
    expect(deleteUserError(admin, admin, 2)).toMatch(/own account/)
  })

  it('blocks deleting the last admin', () => {
    expect(deleteUserError(admin, secondAdmin, 1)).toMatch(/last admin/)
  })

  it('allows deleting a member', () => {
    expect(deleteUserError(admin, member, 1)).toBeNull()
  })
})

describe('changeRoleError', () => {
  it('blocks changing your own role', () => {
    expect(changeRoleError(admin, admin, 'USER', 2)).toMatch(/own role/)
  })

  it('blocks demoting the last admin', () => {
    expect(changeRoleError(admin, secondAdmin, 'USER', 1)).toMatch(/last admin/)
  })

  it('allows promoting a member', () => {
    expect(changeRoleError(admin, member, 'ADMIN', 1)).toBeNull()
  })

  it('treats the current role as a no-op', () => {
    expect(changeRoleError(admin, member, 'USER', 1)).toBeNull()
  })
})

describe('banUserError', () => {
  it('blocks self-ban', () => {
    expect(banUserError(admin, admin)).toMatch(/own account/)
  })

  it('allows banning another user', () => {
    expect(banUserError(admin, member)).toBeNull()
  })
})

describe('isRole', () => {
  it('accepts known roles only', () => {
    expect(isRole('ADMIN')).toBe(true)
    expect(isRole('USER')).toBe(true)
    expect(isRole('SUPERADMIN')).toBe(false)
    expect(isRole(null)).toBe(false)
  })
})
