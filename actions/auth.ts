'use server'

import { AuthError } from 'next-auth'
import { headers } from 'next/headers'

import { recordAudit } from '@/lib/audit'
import { auth, signIn, signOut } from '@/lib/auth'
import { requestIp } from '@/lib/auth-guard'
import { safeNextPath } from '@/lib/paths'
import { hashPassword } from '@/lib/password'
import { prisma } from '@/lib/prisma'
import { getSystemSettings } from '@/lib/settings'
import { loginSchema, registerSchema } from '@/lib/validation'

export interface FormState {
  error?: string
  success?: string
}

export async function loginAction(_state: FormState, formData: FormData): Promise<FormState> {
  const parsed = loginSchema.safeParse({
    email: formData.get('email'),
    password: formData.get('password'),
  })
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? 'Invalid credentials.' }
  }

  const next = safeNextPath(formData.get('next'))

  try {
    await signIn('credentials', {
      email: parsed.data.email,
      password: parsed.data.password,
      redirectTo: next,
    })
    return {}
  } catch (error) {
    if (error instanceof AuthError) {
      return { error: 'Invalid email or password.' }
    }
    throw error
  }
}

export async function registerAction(_state: FormState, formData: FormData): Promise<FormState> {
  const settings = await getSystemSettings()
  if (!settings.allowRegistration) {
    return { error: 'Registration is closed. Ask an administrator for an account.' }
  }

  const parsed = registerSchema.safeParse({
    name: formData.get('name'),
    email: formData.get('email'),
    password: formData.get('password'),
    confirmPassword: formData.get('confirmPassword'),
  })
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? 'Check the form and try again.' }
  }

  const existing = await prisma.user.findUnique({ where: { email: parsed.data.email } })
  if (existing) {
    return { error: 'An account with that email already exists.' }
  }

  const passwordHash = await hashPassword(parsed.data.password)
  const user = await prisma.user.create({
    data: {
      name: parsed.data.name,
      email: parsed.data.email,
      passwordHash,
      role: 'USER',
    },
  })

  const headerList = await headers()
  await recordAudit({
    action: 'REGISTERED',
    actorId: user.id,
    actorEmail: user.email,
    ip: requestIp(headerList),
  })

  try {
    await signIn('credentials', {
      email: parsed.data.email,
      password: parsed.data.password,
      redirectTo: '/account',
    })
    return {}
  } catch (error) {
    if (error instanceof AuthError) {
      return { error: 'Account created. Please sign in.' }
    }
    throw error
  }
}

export async function logoutAction(): Promise<void> {
  const session = await auth()
  if (session?.user?.id) {
    await recordAudit({
      action: 'LOGOUT',
      actorId: session.user.id,
      actorEmail: session.user.email,
    })
  }
  await signOut({ redirectTo: '/login' })
}
