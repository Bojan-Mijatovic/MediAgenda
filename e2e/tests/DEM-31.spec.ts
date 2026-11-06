import { expect, test, type Page } from '@playwright/test';
import { structureInput } from '../support/agenda';
import { evidence } from '../support/evidence';
import { mockApi } from '../support/mock-api';

// DEM-31: the Agenda page (/agenda) should have a red background.
// The ticket gives no exact shade, so the test accepts any clearly red colour
// (red channel high, green and blue low) instead of pinning one hex value.

async function bodyBackground(page: Page): Promise<number[]> {
  const css = await page.locator('body').evaluate((el) => getComputedStyle(el).backgroundColor);
  return (css.match(/\d+(\.\d+)?/g) ?? []).slice(0, 3).map(Number);
}

test('DEM-31: the Agenda page has a red background', async ({ page }) => {
  const api = await mockApi(page);
  await page.goto('/agenda');
  await expect(structureInput(page)).toBeVisible();

  const [r, g, b] = await bodyBackground(page);

  await evidence(page, 'DEM-31', api);

  expect(r, `body background is rgb(${r}, ${g}, ${b}), expected a red`).toBeGreaterThanOrEqual(150);
  expect(g, `body background is rgb(${r}, ${g}, ${b}), expected a red`).toBeLessThanOrEqual(80);
  expect(b, `body background is rgb(${r}, ${g}, ${b}), expected a red`).toBeLessThanOrEqual(80);
});
