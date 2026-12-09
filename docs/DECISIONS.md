# Architecture decisions

Numbered, dated, and append-only. When the spec left something open, the most
conservative and simplest option was chosen, recorded here, and named in the milestone
report.

---

## Part 1 - decisions carried over from the brief

### D1. Stack

Vite + React + TypeScript (strict) + Tailwind CSS.

Extra libraries, and nothing beyond them without asking: **Recharts** (charts),
**date-fns** (dates), **@dnd-kit** (drag to move sessions), **Vitest** (unit tests),
**Playwright** (one mobile-viewport smoke test). The custom accent colour uses the native
`<input type="color">`, so no colour-picker dependency.

### D2. Installable, but not offline

A web app manifest plus icons, so it can be added to the phone's home screen.
**No service worker and no offline mode.** Offline use is not a requirement, and a service
worker would add a cache-invalidation failure mode that could serve a stale app for weeks.

### D3. Hash routing

GitHub Pages has no server-side rewrite, so a deep link to a path 404s on reload.
Hash routing (`#/today`, `#/week`) always resolves. Vite `base: '/workout-schedule/'`;
the manifest `start_url` and `scope` use the same path.

### D4. Hosting: public code repo, private data repo

- `workout-schedule` - **public**. Deployed to GitHub Pages by a GitHub Actions workflow
  on every push to `main`. The program content is not secret, so a public code repo is
  fine and it gets free Pages hosting.
- `workout-schedule-data` - **private**. Holds `data/state.json`.

### D5. Dates are local date strings

Every calendar day is stored as `YYYY-MM-DD`, never as a UTC timestamp. A log written at
00:30 must land on that day, not the previous one. Mutation timestamps (`updatedAt`,
`deletedAt`) are full ISO instants - those are for merge ordering, not for calendars.

### D6. Schema versioning

`state.json` carries `schemaVersion`, starting at **1**. Every bump adds a migration
function in `src/store/migrations.ts` and a test against a fixture of the old shape.
Migrations run on load, before merge.

### D7. Storage and sync: no login, GitHub is the shared store

The single source of truth is `data/state.json` in the private
`workout-schedule-data` repo, written through the GitHub Contents API.

localStorage is **only** a cache for fast first paint plus a queue of unsaved changes, so
nothing is lost if mobile signal drops mid-set. On load, always fetch the latest from
GitHub and merge.

On first use on a device, Settings asks once for a **fine-grained personal access token**,
limited to `workout-schedule-data` with **Contents: read and write**. The token is stored
on that device only, never logged, never committed. That screen carries a short
step-by-step guide for creating and renewing it.

**Sync triggers:**

- on app open, and whenever the tab/app becomes visible again (so the laptop always shows
  the phone's latest logs),
- when the device comes back online,
- after each completed session,
- a manual "Sync now" button,
- on `visibilitychange` (hidden) and `pagehide`, as a flush, so closing the app does not
  strand changes.

Otherwise, writes are debounced to **at most 1 commit per 5 s**.

**Sync algorithm:** GET the file (raw media type, so files over 1 MB still work) together
with its `sha` -> merge with local -> PUT with that `sha`. On **409/422** (the other device
wrote first) re-fetch, merge and retry, **at most 3 times**.

**Encoding:** Base64 goes through UTF-8 (`TextEncoder` / `TextDecoder`). Plain `btoa`
breaks on "degrees C" and Dutch characters.

**Token problems:** 401/403 shows "Token expired or invalid" plus the renewal guide.
Local data is never touched.

Sync status is visible at all times: synced / saving / no connection, changes queued /
error with reason. **Export JSON** and **Import JSON** exist as a manual backup.

Every sync is a git commit, so the repo history doubles as undo. The Settings help text
says so.

### D8. Merge rule

- Every record has `id` + `updatedAt` + `deviceId`. Merge is **per record**; the newest
  `updatedAt` wins.
- Deletions are **tombstones** (`deletedAt`), so a delete on one device is never undone by
  the other.
- Streaks, scores, emergency skips and loads are **always derived from logs, never stored
  as counters**, so a merge cannot corrupt them.

### D9. Token safety and shared origin

The token's access is limited to `workout-schedule-data` only, so a leak cannot touch any
other repo.

**Note:** every GitHub Pages site under the same `username.github.io` origin shares
browser storage. A script hosted on any other Pages site of the same account could read
this app's localStorage, token included. **The user should not host untrusted scripts
under that account's Pages.**

### D10. Program as data, user edits as overrides

`src/program/default-program.ts` holds the exercise library, session templates, week
template, block table and progression parameters. The user's edits are stored as
**overrides** layered on top, never by mutating the default, so "Reset to default" works
per item and globally, and a program bugfix reaches the user without wiping their edits.

### D11. Engine is pure

`src/engine/` holds pure functions with no React and no I/O:
`generateCalendar`, `nextLoad`, `readinessAdjust`, `checkConstraints`, `weeklyScore`,
`recommendations`, `e1rm`. All unit-tested. Training logic never lives in a component.

### D12. i18n

UI strings live in `src/i18n/en.ts` and `nl.ts`; never hard-coded in components.
Program content (exercise names, cues, block notes) carries `{ en, nl }` fields in the
program data, so switching language also translates exercise names.

### D13. Theming via CSS variables

Light / dark / system, 5 accent presets plus a custom colour, compact / comfortable
density, font size small / medium / large. All of it is CSS variables on the root element,
so a theme is just data. WCAG AA contrast in every theme.

### D14. Privacy

The code repo is public. Apart from the app title, no name, age, job, location or health
detail appears in code, docs, commits or test fixtures. Everything says "the user".

### D15. Repository and deploy setup (2026-12-09)

Both repos exist.

- `workout-schedule` - **public**, `main`. `.github/workflows/deploy.yml` runs `npm ci`,
  `npm test` and `npm run build`, then publishes `dist/` to Pages on every push to `main`.
  The Pages source is set to **GitHub Actions**. Until the Vite app lands, the run fails at
  `npm ci` (no `package.json` yet) - expected, not a misconfiguration.
- `workout-schedule-data` - **private**, `main`, holding `data/state.json` and a README.

Two conservative choices made while setting this up:

- **The seed `state.json` is `{ "schemaVersion": 1 }` and nothing else.** No collections
  were invented ahead of the store milestone. The loader treats anything absent as empty,
  so the real shape can be defined in code without needing a migration.
- **Commits use the GitHub `users.noreply` address**, not the real one, so a public repo's
  history does not publish an email address (see D14). Set per repo, not globally.

### D16. Toolchain versions, and oxlint instead of ESLint (2026-12-09)

The scaffold came from the current `npm create vite@latest --template react-ts`, which now
ships **TypeScript 7**, Vite 8 and React 19. Pinned versions: Vite 8.4, TypeScript 7.0,
React 19.3, Tailwind 4.3 (via `@tailwindcss/vite`), Vitest 5.1, Playwright 1.65.
`strict: true` is set explicitly in both tsconfigs - the template no longer sets it.

**`npm run lint` runs `oxlint`, not ESLint.** `typescript-eslint` still caps its peer range
at `typescript >=4.8.4 <6.1.0`, so ESLint cannot parse a TypeScript 7 project without
either `--legacy-peer-deps` or downgrading the compiler. Downgrading the type-checker to
suit a linter is the worse trade, and oxlint is the template's own default and a single
dev dependency. Verified it actually reports violations, not just exit 0.

**Open:** the CLAUDE.md command table still says ESLint. Either that line changes to
oxlint, or TypeScript gets pinned to 5.x and ESLint comes back. Flagged in the M0 report.

### D17. No router dependency

The fixed stack does not list a router, so hash routing is ~20 lines in `src/ui/router.ts`:
a pure `parseHash` plus a `useRoute` hook on the `hashchange` event. Unknown and empty
hashes fall back to Today. `parseHash` is unit-tested; the Playwright smoke test covers
the reload case that D3 exists for.

Also deliberately absent: `jsdom` and `@testing-library/react`. The engine is pure
functions (D11), so unit tests run in Vitest's `node` environment. A DOM test environment
gets added only when a component genuinely needs one.

---

## Part 2 - ambiguities resolved

Each of these was open in the brief. The conservative reading was taken.

### A1. The fast-metres cap needs a usable reference week

The brief caps weekly fast metres at **+20%** versus the last non-deload, non-holiday
week, and exempts W1-W2 as baseline. But W1-W2 are prescribed at ~80% effort, which
produces **zero** fast metres, so a naive cap would block W3 entirely.

**Decision:** the cap is skipped when the reference week has **zero** fast metres, and W1
and W2 carry an explicit `fastMetresCapExempt` flag in the program data. In practice the
cap first binds in W5.

Verified against the default plan (Sprint 1 metres at >=90%, plus the max 20 m of each
flying sprint):

| Week | Sprint 1 | Sprint 2 | Fast m | vs reference |
|---|---|---|---|---|
| W1-W2 | 6x20-30 m @ 80% | - | 0 | exempt |
| W3 | 6x30 @ 90% | - | 180 | reference is 0 -> skipped |
| W4 | deload 2x30 @ 90% | - | 60 | below W3 (required) |
| W5 | 5x30 max | 3x20 | 210 | +16.7% vs W3 |
| W6 | 6x30 max | 3x20 | 240 | +14.3% |
| W7 | 6x30 max | 4x20 | 260 | +8.3% |
| W8 | deload | - | 60 | below W7 |
| W9 | 6x30 max | 5x20 | 280 | +7.7% vs W7 |
| W10 | 6x30 max | 5x20 | 280 | 0% |
| W11 | 7x30 max | 6x20 | 330 | +17.9% |
| W12 | deload | - | 60 | below W11 |

The default plan respects the cap throughout. This table becomes a unit test.

### A2. Sprint 1 reps in block 3

The brief says "6-7 x 30 m" for block 3 without saying which week gets which.

**Decision:** W9 = 6, W10 = 6, W11 = 7. Progressive, and it keeps W11 inside the 20% cap
(see A1).

### A3. Sprint 2 rep progression

"3 reps in W5-6, 4 in W7, then +1 rep every 2 weeks up to 6."

**Decision:** W5 = 3, W6 = 3, W7 = 4, W8 = none (deload), W9 = 5, W10 = 5, W11 = 6,
W12 = none (deload). Counted from W7, +1 every two weeks, capped at 6.

### A4. Tuesday run: odd versus even weeks

**Decision:** parity is on the **program week number**, not the ISO calendar week.
W1, W3, W5, W7, W9, W11 = Zone 2. W2, W6, W10 = 4x4 intervals (5x4 in block 3, so W10
runs 5x4). W4, W8, W12 = the 12-minute test, which replaces the run regardless of parity.

### A5. Holiday week and deload week on the same week

**Decision:** the deload wins. The holiday toggle is ignored on a deload/test week and the
UI explains why - a deload is already a reduced week, and stacking both would drop volume
far enough to lose the test's value. The toggle stays visible and the user can still move
the deload instead.

### A6. Which timezone "local" means

**Decision:** Europe/Amsterdam explicitly, via `Intl.DateTimeFormat` with that timeZone,
not the device's own timezone. Travelling to another timezone then does not silently shift
which day a session belongs to.

### A7. deviceId tie-break direction

The brief says `deviceId` breaks ties on equal `updatedAt` but not how.

**Decision:** the lexicographically **larger** `deviceId` wins. Arbitrary but deterministic,
so both devices converge on the same answer without another round trip.

### A8. Weekly score details

Points: lift 3, sprint 2, run 2, daily routine 1 per day, sauna 0.5 each up to the
4-per-week target (so sauna contributes at most **2.0**).

**Decisions:**
- `y` counts only **non-optional** planned items for that week, after holiday and
  readiness adjustments. Thursday's optional session and Sunday's optional Zone 2 are
  never in `y`.
- Completed optional sessions **add** to `x`, and the displayed percentage is **capped at
  100%**.
- A daily routine counts as done at the **minimum version** or above.
- Displayed as "x of y = z%", with the trend across weeks.

### A9. Emergency skips are derived, not spent

The streak gets 2 emergency skips per 4-week block, and the brief also says counters are
never stored.

**Decision:** skips are computed, not spent. When the streak is evaluated, the first **two**
missed daily-routine days inside the current 4-week block are automatically treated as
excused and the streak continues. Nothing is stored, so a merge cannot corrupt the count.
The UI shows "1 of 2 emergency skips used this block".

### A10. Rest timer defaults

Not specified.

**Decision:** 180 s after a main lift set, 90 s after an accessory set, editable per
exercise and skippable. The timer is a convenience, never a gate on logging.

### A11. Ruck weight schedule

"Start at 10 kg, +2 kg every 2 weeks, capped at 25 kg."

**Decision:** W1-2 = 10, W3-4 = 12, W5-6 = 14, W7-8 = 16, W9-10 = 18, W11-12 = 20 kg.
The 25 kg cap is therefore never reached inside one 12-week cycle; it binds on a second
cycle. Note: a ruck over 20 kg triggers switching rule 4, so the cap and that rule only
interact from cycle 2 onward.

### A12. Default language

**Decision:** English by default, togglable to Dutch at any time, and the choice is stored
in state so it syncs across devices.

### A13. Bodyweight and unloaded accessories

Nordic curls, pull-ups, dips, dead hang and the posture work have no barbell load.

**Decision:** these progress on **reps or time only**; `nextLoad` returns no weight
suggestion for them and double progression runs on the rep range. Pull-ups ("1-2 short of
failure") and dead hang log reps/seconds with no target, so they never trigger a stall.

### A14. e1RM rounding

**Decision:** round the **suggested working weight** to the nearest 2.5 kg. The e1RM value
itself is kept unrounded for charting, so small genuine progress is visible.

### A15. Stall counting across deloads

"No load increase in 3 consecutive exposures of that slot, counted across blocks, with
deloads excluded."

**Decision:** deload and test sessions are skipped entirely when counting exposures -
they neither reset nor advance the counter. Holiday-week sessions **do** count, since the
brief says holiday logs feed the engine like any other log.

---

## Part 3 - tooling and environment

### T1. Machine check (2026-12-09)

git 2.54.0 - Node v24.16.0 - npm 11.13.0 - gh 2.96.0, authenticated as the repo owner over
HTTPS with scopes `gist, read:org, repo, workflow`. Nothing needed installing. `repo` and
`workflow` cover repo creation, push, and the Pages `build_type=workflow` API call.

### T2. Which Claude Code plugins and connectors this project needs

Checked deliberately rather than assumed.

**Used:**
- **context7** (MCP) - current docs for Vite, Tailwind, Recharts, @dnd-kit, dnd and the
  GitHub Contents API. Training-data recall on library APIs is the main avoidable risk
  here. Needs sign-in.
- **playwright** (MCP) - drives the M8 mobile smoke test.
- **`gh` CLI** - repo creation, push, and the Pages API. Not an MCP server.

**Not used:**
- **github** (MCP, Copilot-hosted) - would need a separate GitHub PAT in an environment
  variable. `gh` is already authenticated and covers every GitHub action this project
  needs, so adding a second long-lived credential would be cost without benefit. Left
  unconfigured on purpose.
- **stripe**, **pyright-lsp**, **ui-theme-designer**, **goldfish**, and the various
  claude.ai connectors (Gmail, Drive, Canva, Spotify, ...) - nothing in this project
  touches payments, Python, SAP theming or those services.
- **semgrep** (MCP) - optional. `/security-review` and the `claude-security` plugin cover
  the security pass without it.

### T3. semgrep MCP server, repaired

It had been failing with `CONNECTION_CLOSED`. Three separate causes, found in order:

1. `semgrep-mcp` imports `eval_type_backport` from `pydantic._internal._typing_extra`,
   which pydantic 2.12 removed. Fixed by pinning `pydantic<2.12` and Python 3.12 in the
   server command.
2. The `semgrep` binary was not installed. Fixed with `uv tool install semgrep`
   (1.188.0).
3. Its startup probes `semgrep --pro --version`, which requires a Semgrep account.
   **Still outstanding** - one interactive `semgrep login` by the user would finish it.

The registered command is now:
`uvx --python 3.12 --with "pydantic<2.12" semgrep-mcp`
