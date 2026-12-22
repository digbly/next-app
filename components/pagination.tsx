import Link from 'next/link'

import { buttonVariants } from '@/components/ui/button'
import { paginationWindow } from '@/lib/pagination'
import { cn } from '@/lib/utils'

export interface PaginationProps {
  page: number
  totalPages: number
  basePath: string
  params?: Record<string, string | undefined>
}

export function Pagination({ page, totalPages, basePath, params = {} }: PaginationProps) {
  if (totalPages <= 1) return null

  const href = (target: number) => {
    const search = new URLSearchParams()
    for (const [key, value] of Object.entries(params)) {
      if (value) search.set(key, value)
    }
    if (target > 1) search.set('page', String(target))
    const query = search.toString()
    return query ? `${basePath}?${query}` : basePath
  }

  return (
    <nav aria-label="Pagination" className="flex flex-wrap items-center gap-1">
      {page > 1 ? (
        <Link href={href(page - 1)} className={buttonVariants({ variant: 'outline', size: 'sm' })}>
          Previous
        </Link>
      ) : null}
      {paginationWindow(page, totalPages).map((item, index) =>
        item === '...' ? (
          <span key={`gap-${index}`} className="px-2 text-sm text-muted-foreground">
            …
          </span>
        ) : (
          <Link
            key={item}
            href={href(item)}
            aria-current={item === page ? 'page' : undefined}
            className={cn(
              buttonVariants({ variant: item === page ? 'default' : 'ghost', size: 'sm' }),
              'min-w-8',
            )}
          >
            {item}
          </Link>
        ),
      )}
      {page < totalPages ? (
        <Link href={href(page + 1)} className={buttonVariants({ variant: 'outline', size: 'sm' })}>
          Next
        </Link>
      ) : null}
    </nav>
  )
}
