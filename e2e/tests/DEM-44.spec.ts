import { expect, test } from '@playwright/test';
import { evidence } from '../support/evidence';
import { mockApi } from '../support/mock-api';

// DEM-44: on Prenotazioni, Stato = Annullate must list the cancelled bookings.
// PR-2026-00590 is cancelled (ANNULLATA under Stato = Tutte), so the Annullate filter must show it.

test('DEM-44: the Annullate filter lists the cancelled bookings', async ({ page }) => {
  const api = await mockApi(page);
  await page.goto('/prenotazioni');

  const rows = page.locator('#bookings-table tbody tr');

  // Stato = Tutte: PR-2026-00590 is shown as ANNULLATA.
  await expect(rows).toHaveCount(7);
  await expect(rows.filter({ hasText: 'PR-2026-00590' })).toContainText('ANNULLATA');

  // Stato = Annullate.
  const before = api.bookingListRequests.length;
  await page.locator('#status-filter').selectOption({ label: 'Annullate' });
  await expect.poll(() => api.bookingListRequests.length).toBeGreaterThan(before);
  // Wait until the table has re-rendered for the new filter (either the empty row or real rows).
  await expect(rows.filter({ hasText: 'PR-2026-00570' })).toHaveCount(0);

  await evidence(page, 'DEM-44', api);

  await expect(rows.first(), 'Stato = Annullate must list PR-2026-00590, not "Nessuna prenotazione"').toContainText('PR-2026-00590');
  await expect(rows).toHaveCount(1);
  await expect(rows.first()).toContainText('ANNULLATA');
  expect(api.bookingListRequests.at(-1), 'status sent to GET /api/bookings for Stato = Annullate').toBe('ANNULLATA');
});
