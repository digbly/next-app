'use server'

import { headers } from 'next/headers'
import { revalidatePath } from 'next/cache'

import type { FormState } from '@/actions/auth'
import { recordAudit } from '@/lib/audit'
import { requestIp, requireAdmin } from '@/lib/auth-guard'
import {
  banUserError,
  changeRoleError,
  deleteUserError,
  isRole,
  type Role,
} from '@/lib/permissions'
import { prisma } from '@/lib/prisma'

async function adminCount(): Promise<number> {
  return prisma.user.count({ where: { role: 'ADMIN' } })
}

export async function updateRoleAction(
  _state: FormState,
  formData: FormData,
): Promise<FormState> {
  const actor = await requireAdmin()
  const userId = String(formData.get('userId') ?? '')
  const role = formData.get('role')

  if (!userId || !isRole(role)) return { error: 'Invalid role request.' }

  const target = await prisma.user.findUnique({ where: { id: userId } })
  if (!target) return { error: 'User not found.' }

  const error = changeRoleError(actor, target, role as Role, await adminCount())
  if (error) return { error }

  await prisma.user.update({ where: { id: target.id }, data: { role } })

  const headerList = await headers()
  await recordAudit({
    action: 'USER_ROLE_UPDATED',
    actorId: actor.id,
    actorEmail: actor.email,
    targetType: 'user',
    targetId: target.id,
    metadata: { email: target.email, from: target.role, to: role },
    ip: requestIp(headerList),
  })

  revalidatePath('/admin/users')
  return { success: `Role updated for ${target.email}.` }
}

export async function toggleBanAction(
  _state: FormState,
  formData: FormData,
): Promise<FormState> {
  const actor = await requireAdmin()
  const userId = String(formData.get('userId') ?? '')
  if (!userId) return { error: 'Invalid request.' }

  const target = await prisma.user.findUnique({ where: { id: userId } })
  if (!target) return { error: 'User not found.' }

  const selfError = banUserError(actor, target)
  if (selfError) return { error: selfError }

  const banned = !target.banned
  await prisma.user.update({ where: { id: target.id }, data: { banned } })

  const headerList = await headers()
  await recordAudit({
    action: banned ? 'USER_BANNED' : 'USER_UNBANNED',
    actorId: actor.id,
    actorEmail: actor.email,
    targetType: 'user',
    targetId: target.id,
    metadata: { email: target.email },
    ip: requestIp(headerList),
  })

  revalidatePath('/admin/users')
  return { success: `${target.email} ${banned ? 'banned' : 'unbanned'}.` }
}

export async function deleteUserAction(
  _state: FormState,
  formData: FormData,
): Promise<FormState> {
  const actor = await requireAdmin()
  const userId = String(formData.get('userId') ?? '')
  if (!userId) return { error: 'Invalid request.' }

  const target = await prisma.user.findUnique({ where: { id: userId } })
  if (!target) return { error: 'User not found.' }

  const error = deleteUserError(actor, target, await adminCount())
  if (error) return { error }

  await prisma.user.delete({ where: { id: target.id } })

  const headerList = await headers()
  await recordAudit({
    action: 'USER_DELETED',
    actorId: actor.id,
    actorEmail: actor.email,
    targetType: 'user',
    targetId: target.id,
    metadata: { email: target.email, role: target.role },
    ip: requestIp(headerList),
  })

  revalidatePath('/admin/users')
  return { success: `${target.email} deleted.` }
}
