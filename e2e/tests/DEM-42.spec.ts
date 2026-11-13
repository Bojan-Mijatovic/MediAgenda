import { expect, test } from '@playwright/test';
import { clearStructureWithKeyboard, pickStructure, resourceCodes } from '../support/agenda';
import { evidence } from '../support/evidence';
import { mockApi } from '../support/mock-api';

// DEM-42: emptying the Struttura field with the keyboard must also forget the structure
// that was picked before. Picking a new structure afterwards must search only that one,
// not the old one plus the new one (StructuretimeSlot service called with two structureIds).

test('DEM-42: after clearing Struttura with the keyboard, a new pick searches only the new structure', async ({ page }) => {
  const api = await mockApi(page);
  await page.goto('/agenda');

  // 1 - "Struttura" radio button, search SVIL_MS_VISITE
  await page.locator('input[type="radio"][value="struttura"]').check();
  await pickStructure(page, 'SVIL_MS', 'SVIL_MS_VISITE');

  // 2 - the tables are populated for SVIL_MS_VISITE
  await expect.poll(() => api.timeSlotRequests.length).toBe(1);
  expect(api.timeSlotRequests[0]).toEqual(['SVIL_MS_VISITE']);

  // 3 - clean the field with the keyboard
  await clearStructureWithKeyboard(page);

  // 4 - pick another structure
  await pickStructure(page, 'TEST', 'TEST_GEN_25');
  await expect.poll(() => api.timeSlotRequests.length).toBe(2);
  await expect.poll(() => resourceCodes(page)).not.toEqual([]);

  await evidence(page, 'DEM-42', api);

  // 5 - the StructuretimeSlot service gets only the structure shown in the field
  expect(api.timeSlotRequests.at(-1), 'structureIds sent to POST /api/agenda/structure-timeslots after the second pick').toEqual(['TEST_GEN_25']);
  expect(await resourceCodes(page), 'Risorse list after the second pick').toEqual(['TG_LABORATORIO', 'TG_RADIOLOGIA']);
});
