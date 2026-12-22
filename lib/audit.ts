import { prisma } from '@/lib/prisma'

export const AUDIT_ACTIONS = [
  'LOGIN',
  'LOGIN_FAILED',
  'LOGOUT',
  'REGISTERED',
  'PROFILE_UPDATED',
  'PASSWORD_CHANGED',
  'USER_ROLE_UPDATED',
  'USER_BANNED',
  'USER_UNBANNED',
  'USER_DELETED',
  'SETTINGS_UPDATED',
] as const

export type AuditAction = (typeof AUDIT_ACTIONS)[number]

export interface AuditInput {
  action: AuditAction
  actorId?: string | null
  actorEmail?: string | null
  targetType?: string | null
  targetId?: string | null
  metadata?: Record<string, unknown> | null
  ip?: string | null
}

/** Keep stored metadata small and serializable. */
export function serializeMetadata(metadata?: Record<string, unknown> | null): string | null {
  if (!metadata) return null
  const text = JSON.stringify(metadata)
  return text.length > 2000 ? `${text.slice(0, 1997)}...` : text
}

/** Append one audit entry; a failed write must never break the action itself. */
export async function recordAudit(input: AuditInput): Promise<void> {
  try {
    await prisma.auditLog.create({
      data: {
        action: input.action,
        actorId: input.actorId ?? null,
        actorEmail: input.actorEmail ?? null,
        targetType: input.targetType ?? null,
        targetId: input.targetId ?? null,
        metadata: serializeMetadata(input.metadata),
        ip: input.ip ?? null,
      },
    })
  } catch (error) {
    console.error('audit write failed', error)
  }
}
