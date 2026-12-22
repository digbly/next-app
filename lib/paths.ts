/** Only allow same-origin relative paths as post-login destinations. */
export function safeNextPath(value: unknown): string {
  if (typeof value !== 'string') return '/account'
  if (!value.startsWith('/') || value.startsWith('//')) return '/account'
  return value
}
