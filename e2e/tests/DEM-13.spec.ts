import { expect, test, type Locator, type Page } from '@playwright/test';
import { evidence } from '../support/evidence';
import { mockApi } from '../support/mock-api';

// DEM-13: the Agenda page (/agenda) must have a light yellow background (#fff8e1),
// while Prenotazioni, Pazienti and Report keep the current grey (#f4f6f8).

const LIGHT_YELLOW = 'rgb(255, 248, 225)'; // #fff8e1
const GREY = 'rgb(244, 246, 248)'; // #f4f6f8

/** The colour the user actually sees behind an element: the first non-transparent background up the tree (up to <html>). */
async function visibleBackground(target: Locator): Promise<string> {
  return target.evaluate((el) => {
    for (let node: Element | null = el; node; node = node.parentElement) {
      const bg = getComputedStyle(node).backgroundColor;
      if (bg && bg !== 'transparent' && bg !== 'rgba(0, 0, 0, 0)') return bg;
    }
    return 'transparent';
  });
}

async function openFromSideMenu(page: Page, label: string, path: string, selector: string): Promise<string> {
  await page.locator('app-sidenav a', { hasText: label }).click();
  await expect(page).toHaveURL(new RegExp(`${path}$`));
  await expect(page.locator(selector)).toBeAttached();
  return visibleBackground(page.locator('main.content'));
}

test('DEM-13: the Agenda page background is light yellow (#fff8e1), the other pages stay grey', async ({ page }) => {
  const api = await mockApi(page);

  // Other pages, opened from the side menu: they must keep the grey background.
  await page.goto('/agenda');
  await expect(page.locator('app-agenda-search-mask')).toBeVisible();
  const others = {
    Prenotazioni: await openFromSideMenu(page, 'Prenotazioni', '/prenotazioni', 'app-booking-list'),
    Pazienti: await openFromSideMenu(page, 'Pazienti', '/pazienti', 'app-patient-search'),
    Report: await openFromSideMenu(page, 'Report', '/report', 'app-reports'),
  };

  // Back to the Agenda page from the side menu, as an operator would.
  await page.locator('app-sidenav a', { hasText: 'Agenda' }).click();
  await expect(page).toHaveURL(/\/agenda$/);
  const searchMask = page.locator('app-agenda-search-mask');
  await expect(searchMask).toBeVisible();
  const agendaBehindMask = await visibleBackground(searchMask);
  const agendaBody = await page.evaluate(() => getComputedStyle(document.body).backgroundColor);

  await evidence(page, 'DEM-13', { api, agendaBehindMask, agendaBody, others });

  expect(agendaBehindMask, 'background behind the Agenda search mask').toBe(LIGHT_YELLOW);
  expect(agendaBody, 'page (body) background on /agenda').toBe(LIGHT_YELLOW);
  expect(others, 'background of the other pages').toEqual({ Prenotazioni: GREY, Pazienti: GREY, Report: GREY });
});
