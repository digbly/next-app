import Link from 'next/link'

import { LoginForm } from '@/components/auth/login-form'
import { SiteHeader } from '@/components/site-header'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { auth } from '@/lib/auth'
import { getSystemSettings } from '@/lib/settings'

export const dynamic = 'force-dynamic'

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string }>
}) {
  const [settings, session, params] = await Promise.all([
    getSystemSettings(),
    auth(),
    searchParams,
  ])
  return (
    <div className="min-h-dvh">
      <SiteHeader
        siteName={settings.siteName}
        signedIn={Boolean(session)}
        isAdmin={false}
        allowRegistration={settings.allowRegistration}
      />
      <main className="mx-auto flex max-w-md flex-col px-4 py-16">
        <Card>
          <CardHeader>
            <CardTitle>Sign in</CardTitle>
            <CardDescription>Use the account created by the seed or an admin.</CardDescription>
          </CardHeader>
          <CardContent>
            <LoginForm next={params.next} allowRegistration={settings.allowRegistration} />
          </CardContent>
        </Card>
        <p className="mt-6 text-center text-xs text-muted-foreground">
          <Link href="/" className="hover:underline">
            Back to home
          </Link>
        </p>
      </main>
    </div>
  )
}
