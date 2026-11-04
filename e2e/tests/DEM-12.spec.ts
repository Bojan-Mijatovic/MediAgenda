import { expect, test, type Page } from '@playwright/test';
import { evidence } from '../support/evidence';
import { mockApi } from '../support/mock-api';

// DEM-12: the Agenda page (/agenda) must have a blue background; every other page keeps the default (#f4f6f8).
// The ticket does not fix the shade of blue, so "blue" means: strong blue channel, weak red, blue clearly above green.

type Rgb = [number, number, number];

/** Background colour the user actually sees behind `selector`: the first non-transparent background walking up the DOM. */
async function visibleBackground(page: Page, selector: string): Promise<Rgb> {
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

const isBlue = ([r, g, b]: Rgb) => b >= 150 && r <= 90 && b - g >= 40;
const DEFAULT_BG: Rgb = [244, 246, 248]; // --bg: #f4f6f8

test('DEM-12: the Agenda page has a blue background and the other pages keep the default one', async ({ page }) => {
  const api = await mockApi(page);
  await page.goto('/agenda');
  await expect(page.locator('app-agenda-search-mask')).toBeVisible();

  const agendaBg = await visibleBackground(page, 'app-agenda-search-mask');
  await evidence(page, 'DEM-12', { ...api, agendaBackground: agendaBg });

  expect(isBlue(agendaBg), `Agenda background should be blue, got rgb(${agendaBg.join(', ')})`).toBe(true);

  // Other pages, reached through the side menu, must keep the default background.
  for (const label of ['Prenotazioni', 'Pazienti', 'Report']) {
    await page.locator('app-sidenav a', { hasText: label }).click();
    await expect(page.locator('app-agenda-search-mask')).toHaveCount(0);
    await expect.poll(() => visibleBackground(page, 'main.content'), { message: `${label} background` }).toEqual(DEFAULT_BG);
  }
});
