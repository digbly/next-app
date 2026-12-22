'use client'

import { Moon, Sun } from 'lucide-react'

import { Button } from '@/components/ui/button'

/**
 * Flip the `dark` class on `<html>`; the inline script in the root layout picks
 * the initial theme before hydration. Icons swap with CSS and the button holds
 * no state, so there is no hydration mismatch to reconcile.
 */
export function ThemeToggle() {
  function toggle() {
    const next = !document.documentElement.classList.contains('dark')
    document.documentElement.classList.toggle('dark', next)
    try {
      window.localStorage.setItem('theme', next ? 'dark' : 'light')
    } catch {
      // Private mode can reject storage; the toggle still works for this page.
    }
  }

  return (
    <Button
      variant="ghost"
      size="icon"
      onClick={toggle}
      aria-label="Toggle light or dark theme"
      title="Toggle theme"
    >
      <Sun className="hidden size-4 dark:block" />
      <Moon className="size-4 dark:hidden" />
    </Button>
  )
}
