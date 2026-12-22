import Link from 'next/link'

import { logoutAction } from '@/actions/auth'
import { AdminNav } from '@/components/admin/admin-nav'
import { ThemeToggle } from '@/components/theme-toggle'
import { Badge } from '@/components/ui/badge'
import { buttonVariants } from '@/components/ui/button'
import { requireAdmin } from '@/lib/auth-guard'
import { getSystemSettings } from '@/lib/settings'

export const dynamic = 'force-dynamic'

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const [user, settings] = await Promise.all([requireAdmin(), getSystemSettings()])

  return (
    <div className="min-h-dvh">
      <header className="border-b border-border bg-card">
        <div className="mx-auto flex h-16 w-full max-w-6xl items-center justify-between gap-4 px-4">
          <div className="flex items-center gap-3">
            <Link href="/admin" className="font-semibold tracking-tight">
              {settings.siteName}
            </Link>
            <Badge>Admin</Badge>
          </div>
          <div className="flex items-center gap-2">
            <ThemeToggle />
            <Link href="/account" className={buttonVariants({ variant: 'ghost', size: 'sm' })}>
              {user.name ?? user.email}
            </Link>
            <form action={logoutAction}>
              <button type="submit" className={buttonVariants({ variant: 'outline', size: 'sm' })}>
                Sign out
              </button>
            </form>
          </div>
        </div>
      </header>

      <div className="mx-auto flex w-full max-w-6xl flex-col gap-6 px-4 py-6 lg:flex-row">
        <aside className="lg:w-52 lg:shrink-0">
          <AdminNav />
        </aside>
        <main className="min-w-0 flex-1">{children}</main>
      </div>
    </div>
  )
}
