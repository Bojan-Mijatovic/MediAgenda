import { expect, test } from '@playwright/test';
import { evidence } from '../support/evidence';
import { mockApi } from '../support/mock-api';

// The operator PCs in Milano and Lodi run in the Italian time zone (UTC+1 / UTC+2).
test.use({ timezoneId: 'Europe/Rome' });

test('DEM-30: the birth date typed in Anagrafica paziente is saved and shown unchanged, also after saving again', async ({ page }) => {
  const api = await mockApi(page);
  await page.goto('/pazienti');

  // 1 - Pazienti > NUOVO PAZIENTE
  await page.locator('#new-patient').click();

  // 2 - fill in the fields, Data di nascita 14/06/1991
  await page.locator('#fiscal-code').fill('NRIANB91H54F205U');
  await page.locator('#last-name').fill('Neri');
  await page.locator('#first-name').fill('Anna');
  await page.locator('#sex-f').check();
  await page.locator('#birth-date').fill('14/06/1991');

  // 3 - SALVA, then open the patient
  await page.locator('#save-patient').click();
  await expect(page.locator('#patient-saved')).toContainText('Neri Anna');
  await page.locator('#patient-saved').getByText('Apri la scheda').click();
  await expect(page.locator('#last-name')).toHaveValue('Neri');
  const shownAfterFirstSave = await page.locator('#birth-date').inputValue();

  // Save the same patient again without touching the date
  await page.locator('#save-patient').click();
  await expect(page.locator('#patient-saved')).toContainText('Neri Anna');
  await page.reload();
  await expect(page.locator('#last-name')).toHaveValue('Neri');
  const shownAfterSecondSave = await page.locator('#birth-date').inputValue();

  await evidence(page, 'DEM-30', api);

  expect(api.patientWrites.map((w) => w.body.birthDate), 'birthDate sent to the API on each SALVA').toEqual(['1991-06-14', '1991-06-14']);
  expect(shownAfterFirstSave, 'Data di nascita shown when the patient is opened').toBe('14/06/1991');
  expect(shownAfterSecondSave, 'Data di nascita shown after saving the patient again').toBe('14/06/1991');
});
