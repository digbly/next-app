import { SettingsForm } from '@/components/admin/settings-form'
import { Alert } from '@/components/ui/alert'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { getSystemSettings } from '@/lib/settings'

export const dynamic = 'force-dynamic'

export default async function AdminSettingsPage() {
  const settings = await getSystemSettings()

  return (
    <div className="max-w-2xl space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Settings</h1>
        <p className="text-sm text-muted-foreground">Public site details and registration policy.</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>General</CardTitle>
          <CardDescription>Stored in the database and applied on the next request.</CardDescription>
        </CardHeader>
        <CardContent>
          <SettingsForm settings={settings} />
        </CardContent>
      </Card>

      <Alert>
        The first admin is created by <code className="font-mono">prisma/seed.mjs</code> from
        ADMIN_EMAIL and ADMIN_PASSWORD. Change that password after signing in, or update the env
        values before the first deploy.
      </Alert>
    </div>
  )
}
