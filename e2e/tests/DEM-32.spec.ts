import { expect, test, type Page } from '@playwright/test';
import { structureInput } from '../support/agenda';
import { evidence } from '../support/evidence';
import { mockApi } from '../support/mock-api';

// DEM-32: the Pazienti page (/pazienti) should have a dark blue background.
// The ticket gives no exact shade, so the test accepts any clearly dark blue
// (blue channel dominant, all channels low enough to count as dark) instead of pinning one hex value.
// Other pages must keep the default background once the user leaves Pazienti.

async function bodyBackground(page: Page): Promise<number[]> {
  const css = await page.locator('body').evaluate((el) => getComputedStyle(el).backgroundColor);
  return (css.match(/\d+(\.\d+)?/g) ?? []).slice(0, 3).map(Number);
}

const isDarkBlue = ([r, g, b]: number[]) => b >= 60 && b <= 170 && r <= 60 && g <= 90 && b - r >= 40 && b - g >= 30;

test('DEM-32: the Pazienti page has a dark blue background', async ({ page }) => {
  const api = await mockApi(page);
  await page.goto('/pazienti');
  await expect(page.locator('table tbody tr').first()).toContainText('Bianchi');

  const [r, g, b] = await bodyBackground(page);

  await evidence(page, 'DEM-32', api);

  expect(isDarkBlue([r, g, b]), `body background on /pazienti is rgb(${r}, ${g}, ${b}), expected a dark blue`).toBe(true);

  // Leaving the page (in-app navigation) must not keep the dark blue on other routes.
  await page.locator('app-sidenav a', { hasText: 'Agenda' }).click();
  await expect(structureInput(page)).toBeVisible();
  const other = await bodyBackground(page);
  expect(isDarkBlue(other), `body background on /agenda is rgb(${other.join(', ')}), expected the default (not dark blue)`).toBe(false);
});
