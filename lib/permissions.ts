export const ROLES = ['USER', 'ADMIN'] as const

export type Role = (typeof ROLES)[number]

export interface Actor {
  id: string
  role: string
}

export interface TargetUser {
  id: string
  role: string
}

export function isRole(value: unknown): value is Role {
  return value === 'USER' || value === 'ADMIN'
}

/**
 * Return an error message when deleting `target` is not allowed, otherwise
 * `null`. The last remaining admin can never be deleted, and nobody can delete
 * their own account from the admin console.
 */
export function deleteUserError(
  actor: Actor,
  target: TargetUser,
  adminCount: number,
): string | null {
  if (actor.id === target.id) return 'You cannot delete your own account.'
  if (target.role === 'ADMIN' && adminCount <= 1) {
    return 'The last admin cannot be deleted.'
  }
  return null
}

/** Return an error message when changing `target` to `nextRole`, else `null`. */
export function changeRoleError(
  actor: Actor,
  target: TargetUser,
  nextRole: Role,
  adminCount: number,
): string | null {
  if (actor.id === target.id) return 'You cannot change your own role.'
  if (target.role === nextRole) return null
  if (target.role === 'ADMIN' && nextRole === 'USER' && adminCount <= 1) {
    return 'The last admin cannot be demoted.'
  }
  return null
}

/** Banning your own account would lock you out of the console. */
export function banUserError(actor: Actor, target: TargetUser): string | null {
  return actor.id === target.id ? 'You cannot ban your own account.' : null
}
