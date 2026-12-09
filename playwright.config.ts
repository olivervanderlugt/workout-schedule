import { defineConfig, devices } from '@playwright/test'

/** Mobile smoke test only. Runs separately from `npm test` (Vitest). */
export default defineConfig({
  testDir: './e2e',
  use: { ...devices['Pixel 7'], baseURL: 'http://localhost:5173/workout-schedule/' },
  webServer: {
    command: 'npm run dev',
    url: 'http://localhost:5173/workout-schedule/',
    reuseExistingServer: !process.env.CI,
  },
})
