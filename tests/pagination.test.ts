import { describe, expect, it } from 'vitest'

import { clampPage, pageCount, paginationWindow, parsePage } from '@/lib/pagination'

describe('parsePage', () => {
  it('defaults to one', () => {
    expect(parsePage(undefined)).toBe(1)
    expect(parsePage('abc')).toBe(1)
    expect(parsePage('-3')).toBe(1)
  })

  it('reads the first value of an array', () => {
    expect(parsePage(['4', '9'])).toBe(4)
  })
})

describe('pageCount', () => {
  it('never reports zero pages', () => {
    expect(pageCount(0)).toBe(1)
    expect(pageCount(1)).toBe(1)
    expect(pageCount(21)).toBe(3)
  })
})

describe('clampPage', () => {
  it('keeps the page in range', () => {
    expect(clampPage(0, 3)).toBe(1)
    expect(clampPage(5, 3)).toBe(3)
    expect(clampPage(2, 3)).toBe(2)
  })
})

describe('paginationWindow', () => {
  it('lists every page when there are few', () => {
    expect(paginationWindow(2, 5)).toEqual([1, 2, 3, 4, 5])
  })

  it('collapses the gaps around the current page', () => {
    expect(paginationWindow(5, 12)).toEqual([1, '...', 4, 5, 6, '...', 12])
  })
})
