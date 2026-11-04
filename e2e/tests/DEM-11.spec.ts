import { expect, test, type Page } from '@playwright/test';
import { evidence } from '../support/evidence';
import { mockApi } from '../support/mock-api';

// DEM-11: the Agenda page (/agenda) must have a red background; every other page keeps the default (#f4f6f8).
// The ticket does not fix the shade of red, so "red" means: strong red channel, weak green and blue.

/** Background colour the user actually sees behind `selector`: the first non-transparent background walking up the DOM. */
async function visibleBackground(page: Page, selector: string): Promise<[number, number, number]> {
  return page.locator(selector).first().evaluate((start) => {
    for (let el: Element | null = start; el; el = el.parentElement) {
      const m = getComputedStyle(el).backgroundColor.match(/rgba?\(([^)]+)\)/);
      if (!m) continue;
      const [r, g, b, a = 1] = m[1].split(',').map((v) => parseFloat(v));
      if (a > 0) return [r, g, b] as [number, number, number];
    }
    return [255, 255, 255] as [number, number, number]; // canvas default
  });
}

const isRed = ([r, g, b]: [number, number, number]) => r >= 150 && g <= 90 && b <= 90;
const DEFAULT_BG: [number, number, number] = [244, 246, 248]; // --bg: #f4f6f8

test('DEM-11: the Agenda page has a red background and the other pages keep the default one', async ({ page }) => {
  const api = await mockApi(page);
  await page.goto('/agenda');
  await expect(page.locator('app-agenda-search-mask')).toBeVisible();

  const agendaBg = await visibleBackground(page, 'app-agenda-search-mask');
  await evidence(page, 'DEM-11', { ...api, agendaBackground: agendaBg });

  expect(isRed(agendaBg), `Agenda background should be red, got rgb(${agendaBg.join(', ')})`).toBe(true);

  // Other pages, reached through the side menu, must keep the default background.
  for (const label of ['Prenotazioni', 'Pazienti', 'Report']) {
    await page.locator('app-sidenav a', { hasText: label }).click();
    await expect(page.locator('app-agenda-search-mask')).toHaveCount(0);
    await expect.poll(() => visibleBackground(page, 'main.content'), { message: `${label} background` }).toEqual(DEFAULT_BG);
  }
});
