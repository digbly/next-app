'use server'

import { headers } from 'next/headers'
import { revalidatePath } from 'next/cache'

import type { FormState } from '@/actions/auth'
import { recordAudit } from '@/lib/audit'
import { requestIp, requireAdmin } from '@/lib/auth-guard'
import { prisma } from '@/lib/prisma'
import { settingsSchema } from '@/lib/validation'

export async function updateSettingsAction(
  _state: FormState,
  formData: FormData,
): Promise<FormState> {
  const actor = await requireAdmin()
  const parsed = settingsSchema.safeParse({
    siteName: formData.get('siteName'),
    supportEmail: formData.get('supportEmail') ?? '',
    allowRegistration: formData.get('allowRegistration') ? 'on' : 'off',
  })
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? 'Check the form and try again.' }
  }

  const values = {
    siteName: parsed.data.siteName,
    supportEmail: parsed.data.supportEmail,
    allowRegistration: parsed.data.allowRegistration ? 'true' : 'false',
  }

  await prisma.$transaction(
    Object.entries(values).map(([key, value]) =>
      prisma.systemSetting.upsert({
        where: { key },
        update: { value },
        create: { key, value },
      }),
    ),
  )

  const headerList = await headers()
  await recordAudit({
    action: 'SETTINGS_UPDATED',
    actorId: actor.id,
    actorEmail: actor.email,
    targetType: 'settings',
    metadata: values,
    ip: requestIp(headerList),
  })

  revalidatePath('/admin/settings')
  revalidatePath('/')
  return { success: 'Settings saved.' }
}
