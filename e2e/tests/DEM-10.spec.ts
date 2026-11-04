import { expect, test } from '@playwright/test';
import { clearStructureWithKeyboard, pickStructure, resourceCodes } from '../support/agenda';
import { evidence } from '../support/evidence';
import { mockApi } from '../support/mock-api';

test('DEM-10: after clearing Struttura with the keyboard, picking another structure sends only that structureId', async ({ page }) => {
  const api = await mockApi(page);
  await page.goto('/agenda');

  // 1 - "Struttura" radio button selected, search SVIL_MS_VISITE
  await page.locator('input[name="searchBy"][value="struttura"]').check();
  await pickStructure(page, 'SVIL', 'SVIL_MS_VISITE');

  // 2 - tables are populated for SVIL_MS_VISITE
  await expect.poll(() => api.timeSlotRequests.at(-1)).toEqual(['SVIL_MS_VISITE']);
  await expect.poll(() => resourceCodes(page)).toEqual(['MS_DERMATOLOGIA', 'MS_ORTOPEDIA']);

  // 3 - clear the field with the keyboard
  await clearStructureWithKeyboard(page);

  // 4 - pick another structure
  const requestsBefore = api.timeSlotRequests.length;
  await pickStructure(page, 'TEST', 'TEST_GEN_25');
  await expect.poll(() => api.timeSlotRequests.length).toBeGreaterThan(requestsBefore);
  await expect.poll(() => api.resourceRequests.at(-1)?.includes('TEST_GEN_25')).toBe(true);
  await expect(page.locator('app-resources-list tbody tr', { hasText: 'TG_' }).first()).toBeVisible();

  await evidence(page, 'DEM-10', api);

  // 5 - the StructuretimeSlot service must receive only the structure now in the field
  expect(api.timeSlotRequests.at(-1)).toEqual(['TEST_GEN_25']);
  expect(await resourceCodes(page)).toEqual(['TG_LABORATORIO', 'TG_RADIOLOGIA']);
});
