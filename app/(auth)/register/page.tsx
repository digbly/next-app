import Link from 'next/link'
import { redirect } from 'next/navigation'

import { RegisterForm } from '@/components/auth/register-form'
import { SiteHeader } from '@/components/site-header'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { auth } from '@/lib/auth'
import { getSystemSettings } from '@/lib/settings'

export const dynamic = 'force-dynamic'

export default async function RegisterPage() {
  const [settings, session] = await Promise.all([getSystemSettings(), auth()])
  if (!settings.allowRegistration) redirect('/login?closed=1')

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
            <CardTitle>Create account</CardTitle>
            <CardDescription>New accounts start with the USER role.</CardDescription>
          </CardHeader>
          <CardContent>
            <RegisterForm />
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
