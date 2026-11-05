import { expect, test } from '@playwright/test';
import { structureInput } from '../support/agenda';
import { evidence } from '../support/evidence';
import { mockApi } from '../support/mock-api';

test('DEM-20: the Agenda page has a black background', async ({ page }) => {
  const api = await mockApi(page);
  await page.goto('/agenda');

  // Wait until the Agenda search mask has rendered.
  await expect(structureInput(page)).toBeVisible();

  await evidence(page, 'DEM-20', api);

  await expect(page.locator('body')).toHaveCSS('background-color', 'rgb(0, 0, 0)');
});
