'use server'

import { headers } from 'next/headers'
import { revalidatePath } from 'next/cache'

import type { FormState } from '@/actions/auth'
import { recordAudit } from '@/lib/audit'
import { requestIp, requireUser } from '@/lib/auth-guard'
import { hashPassword, verifyPassword } from '@/lib/password'
import { prisma } from '@/lib/prisma'
import { passwordChangeSchema, profileSchema } from '@/lib/validation'

export async function updateProfileAction(
  _state: FormState,
  formData: FormData,
): Promise<FormState> {
  const user = await requireUser()
  const parsed = profileSchema.safeParse({
    name: formData.get('name'),
    email: formData.get('email'),
  })
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? 'Check the form and try again.' }
  }

  if (parsed.data.email !== user.email) {
    const taken = await prisma.user.findUnique({ where: { email: parsed.data.email } })
    if (taken) return { error: 'That email is already in use.' }
  }

  await prisma.user.update({
    where: { id: user.id },
    data: { name: parsed.data.name, email: parsed.data.email },
  })

  const headerList = await headers()
  await recordAudit({
    action: 'PROFILE_UPDATED',
    actorId: user.id,
    actorEmail: user.email,
    metadata: { emailChanged: parsed.data.email !== user.email },
    ip: requestIp(headerList),
  })

  revalidatePath('/account')
  return { success: 'Profile updated.' }
}

export async function changePasswordAction(
  _state: FormState,
  formData: FormData,
): Promise<FormState> {
  const user = await requireUser()
  const parsed = passwordChangeSchema.safeParse({
    currentPassword: formData.get('currentPassword'),
    newPassword: formData.get('newPassword'),
    confirmPassword: formData.get('confirmPassword'),
  })
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? 'Check the form and try again.' }
  }

  const valid = await verifyPassword(parsed.data.currentPassword, user.passwordHash)
  if (!valid) return { error: 'Current password is incorrect.' }

  const passwordHash = await hashPassword(parsed.data.newPassword)
  await prisma.user.update({ where: { id: user.id }, data: { passwordHash } })

  const headerList = await headers()
  await recordAudit({
    action: 'PASSWORD_CHANGED',
    actorId: user.id,
    actorEmail: user.email,
    ip: requestIp(headerList),
  })

  return { success: 'Password changed.' }
}
