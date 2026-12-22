'use client'

import { useActionState } from 'react'

import type { FormState } from '@/actions/auth'
import { updateSettingsAction } from '@/actions/settings'
import { SubmitButton } from '@/components/submit-button'
import { Alert } from '@/components/ui/alert'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import type { SystemSettings } from '@/lib/settings'

const initialState: FormState = {}

export function SettingsForm({ settings }: { settings: SystemSettings }) {
  const [state, formAction] = useActionState(updateSettingsAction, initialState)

  return (
    <form action={formAction} className="space-y-4">
      {state.error ? <Alert variant="error">{state.error}</Alert> : null}
      {state.success ? <Alert variant="success">{state.success}</Alert> : null}
      <div className="space-y-2">
        <Label htmlFor="siteName">Site name</Label>
        <Input id="siteName" name="siteName" defaultValue={settings.siteName} required />
      </div>
      <div className="space-y-2">
        <Label htmlFor="supportEmail">Support email</Label>
        <Input
          id="supportEmail"
          name="supportEmail"
          type="email"
          defaultValue={settings.supportEmail}
          placeholder="support@example.com"
        />
      </div>
      <label className="flex items-center gap-2 text-sm">
        <input
          type="checkbox"
          name="allowRegistration"
          defaultChecked={settings.allowRegistration}
          className="size-4 accent-[var(--primary)]"
        />
        Allow public registration
      </label>
      <SubmitButton>Save settings</SubmitButton>
    </form>
  )
}
