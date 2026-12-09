import { strings } from '../i18n'
import { routes, useRoute, type Route } from './router'

const screens: Record<Route, (t: ReturnType<typeof strings>) => { title: string; body: string }> = {
  today: (t) => ({ title: t.today.title, body: t.today.placeholder }),
  week: (t) => ({ title: t.week.title, body: t.week.placeholder }),
  settings: (t) => ({ title: t.settings.title, body: t.settings.placeholder }),
}

export default function App() {
  const route = useRoute()
  const t = strings()
  const screen = screens[route](t)

  return (
    <div className="flex min-h-dvh flex-col bg-white text-slate-900 dark:bg-slate-950 dark:text-slate-100">
      <header className="border-b border-slate-200 px-4 py-3 dark:border-slate-800">
        <h1 className="text-sm font-semibold tracking-wide text-slate-500 dark:text-slate-400">
          {t.appTitle}
        </h1>
      </header>

      <main className="flex-1 px-4 py-6">
        <h2 className="text-2xl font-bold">{screen.title}</h2>
        <p className="mt-2 max-w-prose text-slate-600 dark:text-slate-400">{screen.body}</p>
      </main>

      <nav
        aria-label={t.appTitle}
        className="sticky bottom-0 grid grid-cols-3 border-t border-slate-200 bg-white/90 backdrop-blur dark:border-slate-800 dark:bg-slate-950/90"
      >
        {routes.map((item) => (
          <a
            key={item}
            href={`#/${item}`}
            aria-current={item === route ? 'page' : undefined}
            className={`py-3 text-center text-sm font-medium ${
              item === route ? 'text-brand' : 'text-slate-500 dark:text-slate-400'
            }`}
          >
            {t.nav[item]}
          </a>
        ))}
      </nav>
    </div>
  )
}
