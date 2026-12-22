'use client'

import { useActionState } from 'react'

import {
  deleteUserAction,
  toggleBanAction,
  updateRoleAction,
} from '@/actions/admin-users'
import type { FormState } from '@/actions/auth'
import { buttonVariants } from '@/components/ui/button'

const initialState: FormState = {}

export interface AdminUserRow {
  id: string
  email: string
  role: string
  banned: boolean
}

export function UserActions({ user }: { user: AdminUserRow }) {
  const [roleState, roleAction] = useActionState(updateRoleAction, initialState)
  const [banState, banAction] = useActionState(toggleBanAction, initialState)
  const [deleteState, deleteAction] = useActionState(deleteUserAction, initialState)

  const error = roleState.error ?? banState.error ?? deleteState.error
  const success = roleState.success ?? banState.success ?? deleteState.success

  return (
    <div className="flex min-w-64 flex-col gap-1.5">
      <div className="flex flex-wrap items-center gap-1.5">
        <form action={roleAction} className="flex items-center gap-1.5">
          <input type="hidden" name="userId" value={user.id} />
          <select
            name="role"
            defaultValue={user.role}
            aria-label={`Role for ${user.email}`}
            className="h-8 rounded-md border border-input bg-card px-2 text-xs"
          >
            <option value="USER">USER</option>
            <option value="ADMIN">ADMIN</option>
          </select>
          <button type="submit" className={buttonVariants({ variant: 'outline', size: 'sm' })}>
            Set role
          </button>
        </form>

        <form action={banAction}>
          <input type="hidden" name="userId" value={user.id} />
          <button type="submit" className={buttonVariants({ variant: 'secondary', size: 'sm' })}>
            {user.banned ? 'Unban' : 'Ban'}
          </button>
        </form>

        <form
          action={deleteAction}
          onSubmit={(event) => {
            if (!window.confirm(`Delete ${user.email}? This cannot be undone.`)) {
              event.preventDefault()
            }
          }}
        >
          <input type="hidden" name="userId" value={user.id} />
          <button type="submit" className={buttonVariants({ variant: 'danger', size: 'sm' })}>
            Delete
          </button>
        </form>
      </div>
      {error ? (
        <p role="alert" className="text-xs text-danger">
          {error}
        </p>
      ) : null}
      {success ? <p className="text-xs text-success">{success}</p> : null}
    </div>
  )
}
