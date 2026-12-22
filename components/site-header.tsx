import Link from 'next/link'

import { logoutAction } from '@/actions/auth'
import { ThemeToggle } from '@/components/theme-toggle'
import { buttonVariants } from '@/components/ui/button'

export interface SiteHeaderProps {
  siteName: string
  signedIn: boolean
  isAdmin: boolean
  allowRegistration: boolean
}

export function SiteHeader({ siteName, signedIn, isAdmin, allowRegistration }: SiteHeaderProps) {
  return (
    <header className="border-b border-border bg-card">
      <div className="mx-auto flex h-16 w-full max-w-6xl items-center justify-between gap-4 px-4">
        <Link href="/" className="text-base font-semibold tracking-tight">
          {siteName}
        </Link>
        <nav className="flex items-center gap-1">
          <ThemeToggle />
          {signedIn ? (
            <>
              {isAdmin ? (
                <Link href="/admin" className={buttonVariants({ variant: 'ghost' })}>
                  Admin
                </Link>
              ) : null}
              <Link href="/account" className={buttonVariants({ variant: 'ghost' })}>
                Account
              </Link>
              <form action={logoutAction}>
                <button type="submit" className={buttonVariants({ variant: 'outline', size: 'sm' })}>
                  Sign out
                </button>
              </form>
            </>
          ) : (
            <>
              {allowRegistration ? (
                <Link href="/register" className={buttonVariants({ variant: 'ghost' })}>
                  Register
                </Link>
              ) : null}
              <Link href="/login" className={buttonVariants({ size: 'sm' })}>
                Sign in
              </Link>
            </>
          )}
        </nav>
      </div>
    </header>
  )
}
