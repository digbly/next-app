export interface SearchFormProps {
  action: string
  defaultValue?: string
  placeholder: string
  label: string
  extra?: Record<string, string | undefined>
}

/** Plain GET form: the page reads `q` from searchParams, so search is shareable. */
export function SearchForm({ action, defaultValue, placeholder, label, extra = {} }: SearchFormProps) {
  return (
    <form action={action} className="flex w-full max-w-md items-center gap-2">
      {Object.entries(extra).map(([key, value]) =>
        value ? <input key={key} type="hidden" name={key} value={value} /> : null,
      )}
      <input
        type="search"
        name="q"
        defaultValue={defaultValue}
        placeholder={placeholder}
        aria-label={label}
        className="flex h-9 w-full rounded-md border border-input bg-card px-3 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring"
      />
      <button
        type="submit"
        className="inline-flex h-9 items-center rounded-md border border-border bg-card px-3 text-sm font-medium hover:bg-muted"
      >
        Search
      </button>
    </form>
  )
}
