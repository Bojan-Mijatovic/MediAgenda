import { expect, test, type Page } from '@playwright/test';
import { structureInput } from '../support/agenda';
import { evidence } from '../support/evidence';
import { mockApi } from '../support/mock-api';

// DEM-39: the Agenda page (/agenda) should have a blue background.
// The ticket gives no exact shade, so the test accepts any clearly blue colour
// (blue channel dominant over red and green) instead of pinning one hex value.
// The Pazienti page must keep its own dark red background (DEM-33).

async function bodyBackground(page: Page): Promise<number[]> {
  const css = await page.locator('body').evaluate((el) => getComputedStyle(el).backgroundColor);
  return (css.match(/\d+(\.\d+)?/g) ?? []).slice(0, 3).map(Number);
}

const isBlue = ([r, g, b]: number[]) => b >= 70 && b - r >= 40 && b - g >= 25;
const isDarkRed = ([r, g, b]: number[]) => r >= 60 && r <= 170 && g <= 60 && b <= 60 && r - g >= 40 && r - b >= 40;

test('DEM-39: the Agenda page has a blue background', async ({ page }) => {
  const api = await mockApi(page);
  await page.goto('/agenda');
  await expect(structureInput(page)).toBeVisible();

  const agenda = await bodyBackground(page);

  // The Pazienti page keeps its own dark red background.
  await page.locator('app-sidenav a', { hasText: 'Pazienti' }).click();
  await expect(page.locator('table tbody tr').first()).toContainText('Bianchi');
  const pazienti = await bodyBackground(page);

  // Back to the Agenda page for the evidence screenshot.
  await page.locator('app-sidenav a', { hasText: 'Agenda' }).click();
  await expect(structureInput(page)).toBeVisible();
  const agendaAgain = await bodyBackground(page);

  await evidence(page, 'DEM-39', api);

  expect(isBlue(agenda), `body background on /agenda is rgb(${agenda.join(', ')}), expected a blue`).toBe(true);
  expect(isDarkRed(pazienti), `body background on /pazienti is rgb(${pazienti.join(', ')}), expected its dark red`).toBe(true);
  expect(isBlue(agendaAgain), `body background on /agenda after visiting Pazienti is rgb(${agendaAgain.join(', ')}), expected a blue`).toBe(true);
});
