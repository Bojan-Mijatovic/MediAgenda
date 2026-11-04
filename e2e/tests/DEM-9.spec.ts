import { expect, test } from '@playwright/test';
import { clearStructureWithKeyboard, pickStructure, resourceCodes } from '../support/agenda';
import { evidence } from '../support/evidence';
import { mockApi } from '../support/mock-api';

test('DEM-9: after clearing Struttura with the keyboard and picking another structure, only the new structure is searched', async ({ page }) => {
  const api = await mockApi(page);
  await page.goto('/agenda');

  // 1 - "Struttura" radio button selected, search SVIL_MS_VISITE
  await page.getByRole('radio', { name: 'Struttura' }).check();
  await pickStructure(page, 'SVIL', 'SVIL_MS_VISITE');

  // 2 - tables are populated for SVIL_MS_VISITE
  await expect.poll(() => api.timeSlotRequests.at(-1)).toEqual(['SVIL_MS_VISITE']);
  await expect.poll(() => resourceCodes(page)).toEqual(['MS_DERMATOLOGIA', 'MS_ORTOPEDIA']);

  // 3 - clear the field manually with the keyboard
  await clearStructureWithKeyboard(page);

  // 4 - pick another structure
  const timeSlotCallsBefore = api.timeSlotRequests.length;
  await pickStructure(page, 'TEST', 'TEST_GEN_25');
  await expect.poll(() => api.timeSlotRequests.length).toBeGreaterThan(timeSlotCallsBefore);
  await expect.poll(() => resourceCodes(page)).not.toEqual(['MS_DERMATOLOGIA', 'MS_ORTOPEDIA']);

  await evidence(page, 'DEM-9', api);

  // 5 - the StructuretimeSlot service (and resources) must receive only the structure shown in the field
  expect(api.timeSlotRequests.at(-1)).toEqual(['TEST_GEN_25']);
  expect(api.resourceRequests.at(-1)).toEqual(['TEST_GEN_25']);
  expect(await resourceCodes(page)).toEqual(['TG_LABORATORIO', 'TG_RADIOLOGIA']);
});
