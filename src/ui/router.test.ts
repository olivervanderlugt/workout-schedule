import { describe, expect, it } from 'vitest'
import { parseHash, routes } from './router'

describe('parseHash', () => {
  it('reads every known route', () => {
    for (const route of routes) {
      expect(parseHash(`#/${route}`)).toBe(route)
    }
  })

  it('accepts a hash without the slash', () => {
    expect(parseHash('#week')).toBe('week')
  })

  it('ignores case, query strings and trailing segments', () => {
    expect(parseHash('#/Week')).toBe('week')
    expect(parseHash('#/week?day=2')).toBe('week')
    expect(parseHash('#/settings/sync')).toBe('settings')
  })

  it('falls back to today for empty or unknown hashes', () => {
    expect(parseHash('')).toBe('today')
    expect(parseHash('#')).toBe('today')
    expect(parseHash('#/')).toBe('today')
    expect(parseHash('#/nonsense')).toBe('today')
  })
})
