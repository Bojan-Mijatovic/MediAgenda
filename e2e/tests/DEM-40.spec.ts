import { expect, test, type Page } from '@playwright/test';
import { structureInput } from '../support/agenda';
import { evidence } from '../support/evidence';
import { mockApi } from '../support/mock-api';

// DEM-40: the Prenotazioni page (/prenotazioni) should have a dark red background.
// The ticket gives no exact shade ("red dark color"), so the test accepts any clearly
// dark red (red channel dominant, green and blue low) instead of pinning one hex value.
// The Agenda page must keep its own blue background (DEM-39).

async function bodyBackground(page: Page): Promise<number[]> {
  const css = await page.locator('body').evaluate((el) => getComputedStyle(el).backgroundColor);
  return (css.match(/\d+(\.\d+)?/g) ?? []).slice(0, 3).map(Number);
}

const isBlue = ([r, g, b]: number[]) => b >= 70 && b - r >= 40 && b - g >= 25;
const isDarkRed = ([r, g, b]: number[]) => r >= 60 && r <= 170 && g <= 60 && b <= 60 && r - g >= 40 && r - b >= 40;

test('DEM-40: the Prenotazioni page has a dark red background', async ({ page }) => {
  const api = await mockApi(page);
  await page.goto('/prenotazioni');
  await expect(page.locator('#bookings-table tbody tr')).toHaveCount(7);

  const prenotazioni = await bodyBackground(page);

  // The Agenda page keeps its own blue background.
  await page.locator('app-sidenav a', { hasText: 'Agenda' }).click();
  await expect(structureInput(page)).toBeVisible();
  const agenda = await bodyBackground(page);

  // Back to the Prenotazioni page through the menu, as an operator would.
  await page.locator('app-sidenav a', { hasText: 'Prenotazioni' }).click();
  await expect(page.locator('#bookings-table tbody tr')).toHaveCount(7);
  const prenotazioniAgain = await bodyBackground(page);

  await evidence(page, 'DEM-40', api);

  expect(isDarkRed(prenotazioni), `body background on /prenotazioni is rgb(${prenotazioni.join(', ')}), expected a dark red`).toBe(true);
  expect(isBlue(agenda), `body background on /agenda is rgb(${agenda.join(', ')}), expected its blue`).toBe(true);
  expect(isDarkRed(prenotazioniAgain), `body background on /prenotazioni after visiting Agenda is rgb(${prenotazioniAgain.join(', ')}), expected a dark red`).toBe(true);
});
