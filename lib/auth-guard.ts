import { redirect } from 'next/navigation'

import { auth } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

/**
 * Resolve the signed-in user from the database.
 *
 * The JWT only proves the cookie was issued by us; role and ban state are read
 * fresh on every guarded request so an old cookie cannot keep an admin session
 * or a banned account alive.
 */
export async function requireUser() {
  const session = await auth()
  if (!session?.user?.id) redirect('/login')

  const user = await prisma.user.findUnique({ where: { id: session.user.id } })
  if (!user) redirect('/login')
  if (user.banned) redirect('/banned')
  return user
}

export async function requireAdmin() {
  const user = await requireUser()
  if (user.role !== 'ADMIN') redirect('/account')
  return user
}

/** Read the caller's IP from the proxy headers, or `null` outside a request. */
export function requestIp(headers: Headers): string | null {
  const forwarded = headers.get('x-forwarded-for')
  if (forwarded) return forwarded.split(',')[0]?.trim() || null
  return headers.get('x-real-ip')
}
