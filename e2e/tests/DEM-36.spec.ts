import { expect, test } from '@playwright/test';
import { evidence } from '../support/evidence';
import { mockApi } from '../support/mock-api';

// DEM-36: in Anagrafica paziente the birth date typed by the operator (14/06/1991)
// must be saved as that same day ('1991-06-14'), shown unchanged when the patient is
// opened again (Modifica), and stay unchanged when the patient is saved a second time.
// Operator PCs are in Milano and Lodi, so the browser runs in the Europe/Rome time zone.
test.use({ timezoneId: 'Europe/Rome' });

test('DEM-36: the birth date is saved as typed and does not change when the patient is saved again', async ({ page }) => {
  const api = await mockApi(page);

  // 1 - Pazienti > NUOVO PAZIENTE
  await page.goto('/pazienti');
  await page.locator('#new-patient').click();

  // 2 - fill in the fields, Data di nascita 14/06/1991
  await page.locator('#fiscal-code').fill('NRIANB91H54F205U');
  await page.locator('#last-name').fill('Neri');
  await page.locator('#first-name').fill('Anna');
  await page.locator('#sex-f').check();
  await page.locator('#birth-date').fill('14/06/1991');

  // 3 - SALVA
  await page.locator('#save-patient').click();
  await expect(page.locator('#patient-saved')).toContainText('Neri Anna');
  expect(api.patientWrites).toHaveLength(1);
  const created = api.patientWrites[0];

  // ... then open the patient (Modifica)
  await page.goto('/pazienti');
  await page.locator('table tbody tr', { hasText: 'Neri' }).getByText('Modifica').click();
  await expect(page.locator('#last-name')).toHaveValue('Neri');
  await expect(page.locator('#birth-date')).not.toHaveValue('');
  const shownOnReopen = await page.locator('#birth-date').inputValue();

  // Save the same patient again without touching anything.
  await page.locator('#save-patient').click();
  await expect(page.locator('#patient-saved')).toContainText('Neri Anna');
  expect(api.patientWrites).toHaveLength(2);
  const updated = api.patientWrites[1];

  await evidence(page, 'DEM-36', api);

  expect(created.method).toBe('POST');
  expect(created.body.birthDate, 'birthDate sent on NUOVO PAZIENTE > SALVA for 14/06/1991').toBe('1991-06-14');
  expect(shownOnReopen, 'Data di nascita shown when the patient is opened again').toBe('14/06/1991');
  expect(updated.method).toBe('PUT');
  expect(updated.body.birthDate, 'birthDate sent when the same patient is saved again').toBe('1991-06-14');
});
