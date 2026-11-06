import { expect, test } from '@playwright/test';
import { evidence } from '../support/evidence';
import { mockApi } from '../support/mock-api';

// The operators work in Milano and Lodi: the browser runs in Italian time (UTC+1/+2).
test.use({ timezoneId: 'Europe/Rome', locale: 'it-IT' });

test('DEM-37: the birth date typed in Anagrafica paziente is the one shown when the patient is reopened, also after saving again', async ({ page }) => {
  const api = await mockApi(page);
  const birthDate = page.locator('#birth-date');
  const filledDate = /^\d{2}\/\d{2}\/\d{4}$/;

  // 1 - Pazienti > NUOVO PAZIENTE
  await page.goto('/pazienti');
  await page.locator('#new-patient').click();

  // 2 - fill in the fields, Data di nascita 14/06/1991
  await page.locator('#fiscal-code').fill('NRIANB91H54F205U');
  await page.locator('#last-name').fill('Neri');
  await page.locator('#first-name').fill('Anna');
  await page.locator('#sex-f').check();
  await birthDate.fill('14/06/1991');

  // 3 - SALVA, then open the patient (Modifica)
  await page.locator('#save-patient').click();
  await expect(page.locator('#patient-saved')).toContainText('Neri Anna');

  await page.goto('/pazienti');
  await page.locator('table tbody tr', { hasText: 'Neri' }).getByText('Modifica').click();
  await expect(page.locator('#last-name')).toHaveValue('Neri');
  await expect(birthDate).toHaveValue(filledDate);
  const afterFirstSave = await birthDate.inputValue();

  // Save the same patient again without touching the date, then reopen it.
  await page.locator('#save-patient').click();
  await expect(page.locator('#patient-saved')).toContainText('Neri Anna');

  await page.goto('/pazienti');
  await page.locator('table tbody tr', { hasText: 'Neri' }).getByText('Modifica').click();
  await expect(page.locator('#last-name')).toHaveValue('Neri');
  await expect(birthDate).toHaveValue(filledDate);
  const afterSecondSave = await birthDate.inputValue();

  await evidence(page, 'DEM-37', api);

  expect({
    shownAfterFirstSave: afterFirstSave,
    shownAfterSecondSave: afterSecondSave,
    sentToApi: api.patientWrites.map((w) => `${w.method} ${w.body.birthDate}`),
  }).toEqual({
    shownAfterFirstSave: '14/06/1991',
    shownAfterSecondSave: '14/06/1991',
    sentToApi: ['POST 1991-06-14', 'PUT 1991-06-14'],
  });
});
