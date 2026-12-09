/**
 * The English dictionary is the source of the Dictionary type, so every other
 * language is checked against it at compile time. Keys only, no UI logic.
 */
export const en = {
  appTitle: "Oliver's workout schedule",
  nav: {
    today: 'Today',
    week: 'Week',
    settings: 'Settings',
  },
  today: {
    title: 'Today',
    placeholder: 'No session yet. The program and the calendar arrive in the next milestone.',
  },
  week: {
    title: 'This week',
    placeholder: 'The twelve-week plan is not generated yet.',
  },
  settings: {
    title: 'Settings',
    placeholder: 'Sync, language and theme settings arrive in a later milestone.',
  },
}

export type Dictionary = typeof en
