# CLAUDE.md — Oliver's workout schedule

Personal training web app for a single user. It runs a 12-week science-based program
(strength + sprints + conditioning + a daily mobility/stretch/posture routine + sauna),
shows exactly what to do today, lets the user change anything, and re-plans the rest of
the 12 weeks automatically with an explanation.

App title, exactly: **Oliver's workout schedule**

## Hard rules

1. **Privacy.** The code repo is public. Apart from the app title, never put the user's
   name, age, job, location, health details or any other personal detail into code, docs,
   commit messages or test fixtures. Write "the user".
2. **No secrets in the repo.** The GitHub token lives in `localStorage` on the device
   only. Never log it, never commit it, never send it anywhere but `api.github.com`.
3. **Training logic lives in data and pure functions**, never inside UI components.
   `src/program/` = data. `src/engine/` = pure functions. Components read and render.
4. **No new dependencies** beyond the approved list without asking first.
5. **Dates are local date strings** `YYYY-MM-DD` (Europe/Amsterdam). Never a UTC
   timestamp for a calendar day — a log at 00:30 must land on the right day.
6. **Derived, never stored.** Streaks, weekly scores, emergency skips, loads and PRs are
   always computed from logs. Storing them as counters makes merges corrupt them.
7. **No hard-coded UI text.** All strings go through `src/i18n/en.ts` / `nl.ts`.
   Program content carries `{ en, nl }` fields.
8. Prefer simple, boring, well-tested code. This must survive 12+ weeks of daily use.

## Commands

| Command | What |
|---|---|
| `npm run dev` | Vite dev server |
| `npm run build` | Type-check (`tsc -b`) + production build — must pass before every commit |
| `npm test` | Vitest unit tests (engine, merge, migrations) — must pass before every commit |
| `npm run e2e` | Playwright mobile smoke test (separate from `npm test`) |
| `npm run lint` | ESLint |

## Stack (fixed)

Vite · React · TypeScript (strict) · Tailwind CSS · hash routing (GitHub Pages never 404s) ·
web app manifest + icons (installable; **no service worker, no offline mode**) ·
Recharts · date-fns · @dnd-kit · Vitest · Playwright · native `<input type="color">`.

`base: '/workout-schedule/'` in Vite; manifest `start_url` and `scope` match.

## Layout

```
src/
  program/default-program.ts   exercise library, session templates, week template,
                               block table, progression parameters  (DATA ONLY)
  engine/                      pure, unit-tested, no React, no I/O
    generateCalendar.ts        (program, overrides, startDate) -> 12 weeks of days
    nextLoad.ts                (exerciseHistory, rules) -> suggested load + reason
    readinessAdjust.ts         (session, checkin) -> adjusted session + reason
    checkConstraints.ts        (weekPlan) -> rule warnings (never hard blocks)
    weeklyScore.ts             (logs, plan) -> { got, max, pct }
    recommendations.ts         (state) -> [{ what, why, accept, dismiss }]
    e1rm.ts                    Epley with RIR
  store/                       GitHub Contents API sync, merge, localStorage cache/queue
  i18n/en.ts nl.ts
  ui/                          screens + components
docs/PROGRAM.md                the training spec
docs/DECISIONS.md              architecture decisions + resolved ambiguities
```

## State

`state.json` carries `schemaVersion`. Every bump gets a migration function in
`src/store/migrations.ts` plus a test on a real fixture of the old shape.

Every record has `id`, `updatedAt`, `deviceId`. Deletions are tombstones (`deletedAt`).
Merge is per record: newest `updatedAt` wins, `deviceId` breaks ties.

The user's edits are **overrides** layered on `default-program.ts`. Never mutate the
default. "Reset to default" works per item and globally.

## Milestone discipline

A milestone is done only when: `npm run build` passes, `npm test` passes, the work is
committed and pushed to `main` (pushing deploys), and a 3–5 line report is given —
what works, how to try it, what's next, which ambiguities were resolved.

**When the spec leaves something open:** pick the most conservative, simplest option,
log it in `docs/DECISIONS.md`, and name it in the milestone report. Stop and ask only for:
architecture changes, new dependencies, or anything risking data loss or token security.
