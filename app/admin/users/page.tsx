import { UserActions } from '@/components/admin/user-actions'
import { Pagination } from '@/components/pagination'
import { SearchForm } from '@/components/search-form'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { clampPage, PAGE_SIZE, pageCount, parsePage } from '@/lib/pagination'
import { prisma } from '@/lib/prisma'

export const dynamic = 'force-dynamic'

export default async function AdminUsersPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; page?: string }>
}) {
  const params = await searchParams
  const q = (params.q ?? '').trim()
  const where = q
    ? {
        OR: [{ email: { contains: q } }, { name: { contains: q } }],
      }
    : {}

  const total = await prisma.user.count({ where })
  const totalPages = pageCount(total)
  const page = clampPage(parsePage(params.page), totalPages)
  const users = await prisma.user.findMany({
    where,
    orderBy: [{ createdAt: 'desc' }, { id: 'desc' }],
    skip: (page - 1) * PAGE_SIZE,
    take: PAGE_SIZE,
  })

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Users</h1>
          <p className="text-sm text-muted-foreground">
            {total} {total === 1 ? 'account' : 'accounts'}
            {q ? ` matching “${q}”` : ''}.
          </p>
        </div>
        <SearchForm action="/admin/users" defaultValue={q} placeholder="Search name or email" label="Search users" />
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Accounts</CardTitle>
          <CardDescription>
            Role changes, bans, and deletes are recorded in the audit log.
          </CardDescription>
        </CardHeader>
        <CardContent>
          {users.length === 0 ? (
            <p className="py-8 text-center text-sm text-muted-foreground">No users found.</p>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>User</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Joined</TableHead>
                  <TableHead>Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {users.map((user) => (
                  <TableRow key={user.id}>
                    <TableCell>
                      <div className="font-medium">{user.name ?? '—'}</div>
                      <div className="text-xs text-muted-foreground">{user.email}</div>
                    </TableCell>
                    <TableCell>
                      <div className="flex flex-col items-start gap-1">
                        <Badge variant={user.role === 'ADMIN' ? 'success' : 'secondary'}>
                          {user.role}
                        </Badge>
                        {user.banned ? <Badge variant="danger">Banned</Badge> : null}
                      </div>
                    </TableCell>
                    <TableCell className="whitespace-nowrap text-xs text-muted-foreground">
                      {user.createdAt.toLocaleDateString('en-US', { dateStyle: 'medium' })}
                    </TableCell>
                    <TableCell>
                      <UserActions
                        user={{
                          id: user.id,
                          email: user.email,
                          role: user.role,
                          banned: user.banned,
                        }}
                      />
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
          basePath="/admin/users"
          params={{ q: q || undefined }}
        />
      </div>
    </div>
  )
}
