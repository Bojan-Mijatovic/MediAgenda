import { expect, test, type Page } from '@playwright/test';
import { structureInput } from '../support/agenda';
import { evidence } from '../support/evidence';
import { mockApi } from '../support/mock-api';

// DEM-32: the Pazienti page (/pazienti) gets its own dark background.
// DEM-33 changed the colour from dark blue to dark red, so this test now expects dark red.
// The ticket gives no exact shade, so the test accepts any clearly dark red
// (red channel dominant, all channels low enough to count as dark) instead of pinning one hex value.
// Other pages must keep the default background once the user leaves Pazienti.

async function bodyBackground(page: Page): Promise<number[]> {
  const css = await page.locator('body').evaluate((el) => getComputedStyle(el).backgroundColor);
  return (css.match(/\d+(\.\d+)?/g) ?? []).slice(0, 3).map(Number);
}

const isDarkRed = ([r, g, b]: number[]) => r >= 60 && r <= 170 && g <= 60 && b <= 60 && r - g >= 40 && r - b >= 40;

test('DEM-32: the Pazienti page has its own dark (now dark red, DEM-33) background', async ({ page }) => {
  const api = await mockApi(page);
  await page.goto('/pazienti');
  await expect(page.locator('table tbody tr').first()).toContainText('Bianchi');

  const [r, g, b] = await bodyBackground(page);

  await evidence(page, 'DEM-32', api);

  expect(isDarkRed([r, g, b]), `body background on /pazienti is rgb(${r}, ${g}, ${b}), expected a dark red`).toBe(true);

  // Leaving the page (in-app navigation) must not keep the dark background on other routes.
  await page.locator('app-sidenav a', { hasText: 'Agenda' }).click();
  await expect(structureInput(page)).toBeVisible();
  const other = await bodyBackground(page);
  expect(isDarkRed(other), `body background on /agenda is rgb(${other.join(', ')}), expected the default (not dark red)`).toBe(false);
});
