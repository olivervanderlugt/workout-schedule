import { expect, test } from '@playwright/test'

test('the app loads on Today and hash routes survive a reload', async ({ page }) => {
  await page.goto('./')
  await expect(page.getByRole('heading', { level: 2 })).toHaveText('Today')

  await page.getByRole('link', { name: 'Week' }).click()
  await expect(page.getByRole('heading', { level: 2 })).toHaveText('This week')

  // GitHub Pages cannot rewrite paths, so a reload on a deep link must still work (D3).
  await page.reload()
  await expect(page.getByRole('heading', { level: 2 })).toHaveText('This week')
})
