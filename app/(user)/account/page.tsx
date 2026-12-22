import { PasswordForm } from '@/components/account/password-form'
import { ProfileForm } from '@/components/account/profile-form'
import { SiteHeader } from '@/components/site-header'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { requireUser } from '@/lib/auth-guard'
import { getSystemSettings } from '@/lib/settings'

export const dynamic = 'force-dynamic'

function initials(name: string | null, email: string): string {
  const source = (name ?? email).trim()
  return source
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? '')
    .join('')
}

export default async function AccountPage() {
  const [user, settings] = await Promise.all([requireUser(), getSystemSettings()])

  return (
    <div className="min-h-dvh">
      <SiteHeader
        siteName={settings.siteName}
        signedIn
        isAdmin={user.role === 'ADMIN'}
        allowRegistration={settings.allowRegistration}
      />
      <main className="mx-auto max-w-4xl space-y-6 px-4 py-10">
        <div className="flex items-center gap-4">
          <div className="grid size-14 place-items-center rounded-full bg-primary/10 text-lg font-semibold text-primary">
            {initials(user.name, user.email)}
          </div>
          <div>
            <h1 className="text-xl font-semibold">{user.name ?? 'Your account'}</h1>
            <p className="text-sm text-muted-foreground">{user.email}</p>
          </div>
          <Badge variant={user.role === 'ADMIN' ? 'success' : 'secondary'} className="ml-auto">
            {user.role}
          </Badge>
        </div>

        <div className="grid gap-6 md:grid-cols-2">
          <Card>
            <CardHeader>
              <CardTitle>Profile</CardTitle>
              <CardDescription>Update the name and email on your account.</CardDescription>
            </CardHeader>
            <CardContent>
              <ProfileForm name={user.name ?? ''} email={user.email} />
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Password</CardTitle>
              <CardDescription>Choose a password with at least 8 characters.</CardDescription>
            </CardHeader>
            <CardContent>
              <PasswordForm />
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  )
}
