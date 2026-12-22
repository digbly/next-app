import { Pagination } from '@/components/pagination'
import { SearchForm } from '@/components/search-form'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { AUDIT_ACTIONS } from '@/lib/audit'
import { clampPage, PAGE_SIZE, pageCount, parsePage } from '@/lib/pagination'
import { prisma } from '@/lib/prisma'

export const dynamic = 'force-dynamic'

const ACTION_LABELS: Record<string, string> = {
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

export default async function AdminAuditLogsPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; action?: string; page?: string }>
}) {
  const params = await searchParams
  const q = (params.q ?? '').trim()
  const action = params.action && params.action !== 'all' ? params.action : ''
  const where = {
    ...(action ? { action } : {}),
    ...(q
      ? {
          OR: [
            { actorEmail: { contains: q } },
            { targetId: { contains: q } },
            { metadata: { contains: q } },
          ],
        }
      : {}),
  }

  const total = await prisma.auditLog.count({ where })
  const totalPages = pageCount(total)
  const page = clampPage(parsePage(params.page), totalPages)
  const entries = await prisma.auditLog.findMany({
    where,
    orderBy: [{ createdAt: 'desc' }, { id: 'desc' }],
    skip: (page - 1) * PAGE_SIZE,
    take: PAGE_SIZE,
  })

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Audit log</h1>
          <p className="text-sm text-muted-foreground">
            {total} {total === 1 ? 'entry' : 'entries'}.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <form action="/admin/audit-logs" className="flex items-center gap-2">
            <input type="hidden" name="q" value={q} />
            <select
              name="action"
              defaultValue={action || 'all'}
              aria-label="Filter by action"
              className="h-9 rounded-md border border-input bg-card px-2 text-sm"
            >
              <option value="all">All actions</option>
              {AUDIT_ACTIONS.map((value) => (
                <option key={value} value={value}>
                  {ACTION_LABELS[value] ?? value}
                </option>
              ))}
            </select>
            <button
              type="submit"
              className="inline-flex h-9 items-center rounded-md border border-border bg-card px-3 text-sm font-medium hover:bg-muted"
            >
              Filter
            </button>
          </form>
          <SearchForm
            action="/admin/audit-logs"
            defaultValue={q}
            placeholder="Search actor, target, metadata"
            label="Search audit log"
            extra={{ action: action || undefined }}
          />
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Activity</CardTitle>
          <CardDescription>Newest first. Metadata is stored as compact JSON.</CardDescription>
        </CardHeader>
        <CardContent>
          {entries.length === 0 ? (
            <p className="py-8 text-center text-sm text-muted-foreground">No entries found.</p>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>When</TableHead>
                  <TableHead>Action</TableHead>
                  <TableHead>Actor</TableHead>
                  <TableHead>Target</TableHead>
                  <TableHead>Metadata</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {entries.map((entry) => (
                  <TableRow key={entry.id}>
                    <TableCell className="whitespace-nowrap text-xs text-muted-foreground">
                      {entry.createdAt.toLocaleString('en-US', {
                        dateStyle: 'medium',
                        timeStyle: 'short',
                      })}
                    </TableCell>
                    <TableCell>
                      <Badge variant={entry.action.includes('FAILED') ? 'danger' : 'secondary'}>
                        {ACTION_LABELS[entry.action] ?? entry.action}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-xs">{entry.actorEmail ?? '—'}</TableCell>
                    <TableCell className="text-xs">
                      {entry.targetType ? `${entry.targetType}: ${entry.targetId ?? '—'}` : '—'}
                    </TableCell>
                    <TableCell className="max-w-64 break-all font-mono text-[11px] text-muted-foreground">
                      {entry.metadata ?? '—'}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      <div className="flex justify-end">
        <Pagination
          page={page}
          totalPages={totalPages}
          basePath="/admin/audit-logs"
          params={{ q: q || undefined, action: action || undefined }}
        />
      </div>
    </div>
  )
}
