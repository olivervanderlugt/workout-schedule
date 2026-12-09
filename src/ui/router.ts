import { useEffect, useState } from 'react'

/**
 * Hash routing: GitHub Pages has no server-side rewrite, so '#/today' always
 * resolves on reload while '/today' would 404 (D3).
 */
export const routes = ['today', 'week', 'settings'] as const

export type Route = (typeof routes)[number]

export const defaultRoute: Route = 'today'

/** Pure: '#/week?x=1' -> 'week'. Anything unknown or empty falls back to Today. */
export function parseHash(hash: string): Route {
  const first = hash.replace(/^#/, '').split(/[?#]/)[0].split('/').filter(Boolean)[0]
  const candidate = first?.toLowerCase()
  return routes.find((route) => route === candidate) ?? defaultRoute
}

export function useRoute(): Route {
  const [route, setRoute] = useState(() => parseHash(window.location.hash))

  useEffect(() => {
    const onHashChange = () => setRoute(parseHash(window.location.hash))
    window.addEventListener('hashchange', onHashChange)
    return () => window.removeEventListener('hashchange', onHashChange)
  }, [])

  return route
}
