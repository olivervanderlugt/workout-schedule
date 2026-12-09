# Oliver's workout schedule

A personal 12-week training app: strength, sprints, conditioning, a daily
mobility/stretch/posture routine, and sauna. It shows exactly what to do today, lets any
part of the plan be changed, and re-plans the remaining weeks automatically with an
explanation.

Deployed to GitHub Pages on every push to `main`:
<https://olivervanderlugt.github.io/workout-schedule/>

- [`docs/PROGRAM.md`](docs/PROGRAM.md) — the training spec (intent)
- [`docs/DECISIONS.md`](docs/DECISIONS.md) — architecture decisions and resolved ambiguities

## Data

No login and no backend. State lives as `data/state.json` in a **separate private repo**,
read and written from the browser through the GitHub Contents API using a fine-grained
personal access token that is stored on the device only. Nothing sensitive is in this
repo, and the token is never committed or logged.

## Commands

| Command | What |
|---|---|
| `npm run dev` | Vite dev server |
| `npm run build` | Type-check + production build |
| `npm test` | Vitest unit tests |
| `npm run e2e` | Playwright mobile smoke test |
| `npm run lint` | oxlint (see D16) |

## Stack

Vite · React · TypeScript (strict) · Tailwind CSS · hash routing · installable web app
manifest (no service worker, no offline mode) · Recharts · date-fns · @dnd-kit · Vitest ·
Playwright.
