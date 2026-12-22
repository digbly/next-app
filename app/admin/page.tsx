import Link from 'next/link'

import { Badge } from '@/components/ui/badge'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { AUDIT_ACTIONS, type AuditAction } from '@/lib/audit'
import { daysAgo } from '@/lib/time'
import { prisma } from '@/lib/prisma'

export const dynamic = 'force-dynamic'

const ACTION_LABELS: Record<AuditAction, string> = {
  LOGIN: 'Signed in',
  LOGIN_FAILED: 'Failed sign-in',
  LOGOUT: 'Signed out',
  REGISTERED: 'Registered',
  PROFILE_UPDATED: 'Updated profile',
  PASSWORD_CHANGED: 'Changed password',
  USER_ROLE_UPDATED: 'Changed role',
  USER_BANNED: 'Banned user',
  USER_UNBANNED: 'Unbanned user',
  USER_DELETED: 'Deleted user',
  SETTINGS_UPDATED: 'Updated settings',
}

function actionLabel(action: string): string {
  return AUDIT_ACTIONS.includes(action as AuditAction)
    ? ACTION_LABELS[action as AuditAction]
    : action
}

export default async function AdminDashboardPage() {
  const since = daysAgo(7)
  const [totalUsers, admins, banned, newUsers, recent] = await Promise.all([
    prisma.user.count(),
    prisma.user.count({ where: { role: 'ADMIN' } }),
    prisma.user.count({ where: { banned: true } }),
    prisma.user.count({ where: { createdAt: { gte: since } } }),
    prisma.auditLog.findMany({ orderBy: { createdAt: 'desc' }, take: 8 }),
  ])

  const stats = [
    { label: 'Total users', value: totalUsers },
    { label: 'Admins', value: admins },
    { label: 'Banned', value: banned },
    { label: 'New in 7 days', value: newUsers },
  ]

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Dashboard</h1>
        <p className="text-sm text-muted-foreground">A snapshot of accounts and recent admin activity.</p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {stats.map((stat) => (
          <Card key={stat.label}>
            <CardHeader className="pb-2">
              <CardDescription>{stat.label}</CardDescription>
              <p className="text-3xl font-semibold tabular-nums">{stat.value}</p>
            </CardHeader>
          </Card>
        ))}
      </div>

      <Card>
        <CardHeader className="flex-row items-center justify-between">
          <div>
            <CardTitle>Recent activity</CardTitle>
            <CardDescription>Latest audit entries.</CardDescription>
          </div>
          <Link href="/admin/audit-logs" className="text-sm font-medium text-primary hover:underline">
            View all
          </Link>
        </CardHeader>
        <CardContent>
          {recent.length === 0 ? (
            <p className="text-sm text-muted-foreground">No activity yet.</p>
          ) : (
            <ul className="divide-y divide-border">
              {recent.map((entry) => (
                <li key={entry.id} className="flex flex-wrap items-center justify-between gap-2 py-2.5">
                  <div className="flex items-center gap-2">
                    <Badge variant={entry.action.includes('FAILED') ? 'danger' : 'secondary'}>
                      {actionLabel(entry.action)}
                    </Badge>
                    <span className="text-sm">{entry.actorEmail ?? 'Anonymous'}</span>
                  </div>
                  <time className="text-xs text-muted-foreground" dateTime={entry.createdAt.toISOString()}>
                    {entry.createdAt.toLocaleString('en-US', {
                      dateStyle: 'medium',
                      timeStyle: 'short',
                    })}
                  </time>
                </li>
              ))}
            </ul>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
