import { ShieldCheck, Users, KeyRound } from 'lucide-react'
import Link from 'next/link'

import { SiteHeader } from '@/components/site-header'
import { buttonVariants } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { auth } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { getSystemSettings } from '@/lib/settings'

export const dynamic = 'force-dynamic'

const FEATURES = [
  {
    icon: KeyRound,
    title: 'Authentication',
    body: 'Email and password sign-in with hashed credentials, JWT sessions, and protected routes.',
  },
  {
    icon: Users,
    title: 'User management',
    body: 'Search, paginate, change roles, ban accounts, and delete users from the admin console.',
  },
  {
    icon: ShieldCheck,
    title: 'Audit trail',
    body: 'Every privileged action is recorded with the actor, target, and metadata.',
  },
]

export default async function HomePage() {
  const [settings, session] = await Promise.all([getSystemSettings(), auth()])
  let isAdmin = false
  if (session?.user?.id) {
    const user = await prisma.user.findUnique({
      where: { id: session.user.id },
      select: { role: true, banned: true },
    })
    isAdmin = user?.role === 'ADMIN' && !user.banned
  }

  return (
    <div className="min-h-dvh">
      <SiteHeader
        siteName={settings.siteName}
        signedIn={Boolean(session)}
        isAdmin={isAdmin}
        allowRegistration={settings.allowRegistration}
      />
      <main>
        <section className="mx-auto max-w-6xl px-4 py-20">
          <p className="text-sm font-semibold uppercase tracking-widest text-primary">
            Next.js admin starter
          </p>
          <h1 className="mt-3 max-w-3xl text-4xl font-bold tracking-tight sm:text-5xl">
            Ship the product, not another login screen.
          </h1>
          <p className="mt-4 max-w-2xl text-lg text-muted-foreground">
            A batteries-included App Router template with authentication, roles, user management,
            audit logging, and system settings — ready for the first feature.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link href={session ? '/account' : '/login'} className={buttonVariants({ size: 'lg' })}>
              {session ? 'Open your account' : 'Sign in'}
            </Link>
            {settings.allowRegistration && !session ? (
              <Link
                href="/register"
                className={buttonVariants({ variant: 'outline', size: 'lg' })}
              >
                Create an account
              </Link>
            ) : null}
          </div>
        </section>

        <section className="mx-auto grid max-w-6xl gap-4 px-4 pb-24 sm:grid-cols-3">
          {FEATURES.map((feature) => {
            const Icon = feature.icon
            return (
              <Card key={feature.title}>
                <CardHeader>
                  <Icon className="size-5 text-primary" />
                  <CardTitle>{feature.title}</CardTitle>
                </CardHeader>
                <CardContent className="text-sm text-muted-foreground">{feature.body}</CardContent>
              </Card>
            )
          })}
        </section>
      </main>
    </div>
  )
}
