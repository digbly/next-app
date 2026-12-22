import { prisma } from '@/lib/prisma'

export const SETTING_KEYS = ['siteName', 'allowRegistration', 'supportEmail'] as const

export type SettingKey = (typeof SETTING_KEYS)[number]

export interface SystemSettings {
  siteName: string
  allowRegistration: boolean
  supportEmail: string
}

export const DEFAULT_SETTINGS: SystemSettings = {
  siteName: 'Next Admin',
  allowRegistration: true,
  supportEmail: '',
}

/** Parse the stored string form of a boolean with a safe fallback. */
export function parseBoolean(value: string | null | undefined, fallback: boolean): boolean {
  if (!value) return fallback
  const normalized = value.trim().toLowerCase()
  if (['1', 'true', 'yes', 'on'].includes(normalized)) return true
  if (['0', 'false', 'no', 'off'].includes(normalized)) return false
  return fallback
}

/** Read the settings, falling back to defaults for missing keys. */
export async function getSystemSettings(): Promise<SystemSettings> {
  const rows = await prisma.systemSetting.findMany({ where: { key: { in: [...SETTING_KEYS] } } })
  const values = new Map(rows.map((row) => [row.key, row.value]))
  return {
    siteName: values.get('siteName')?.trim() || DEFAULT_SETTINGS.siteName,
    allowRegistration: parseBoolean(
      values.get('allowRegistration'),
      DEFAULT_SETTINGS.allowRegistration,
    ),
    supportEmail: values.get('supportEmail')?.trim() ?? DEFAULT_SETTINGS.supportEmail,
  }
}
