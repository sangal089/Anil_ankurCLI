import { test, expect } from '@playwright/test';
import { LabTestsPage } from '../pages/LabTestsPage.js';

test.describe('1mg.com — Lab Tests Module', () => {
  test('TC-1: Search for a lab test by name', async ({ page }) => {
    const labTestsPage = new LabTestsPage(page);
    await labTestsPage.goto();
    await labTestsPage.searchTest('Lipid Profile');
    const url = await labTestsPage.getUrl();
    expect(url).toContain('/labs');
  });

  test('TC-2: Browse Full Body Checkup packages', async ({ page }) => {
    const labTestsPage = new LabTestsPage(page);
    await labTestsPage.clickFullBodyPackages();
    const url = await labTestsPage.getUrl();
    expect(url).toContain('full-body-check-up');
    const count = await labTestsPage.getPackageCardsCount();
    expect(count).toBeGreaterThan(0);
  });

  test('TC-3: Quick Action — Book via Phone Call', async ({ page }) => {
    const labTestsPage = new LabTestsPage(page);
    await labTestsPage.goto();
    await labTestsPage.clickBookViaPhone();
    await expect(labTestsPage.helplineNumber).toBeVisible();
  });

  test('TC-4: Filter lab tests by Thyroid category', async ({ page }) => {
    const labTestsPage = new LabTestsPage(page);
    await labTestsPage.clickThyroidCategory();
    const url = await labTestsPage.getUrl();
    expect(url).toContain('Thyroid');
    const count = await labTestsPage.getPackageCardsCount();
    expect(count).toBeGreaterThan(0);
  });
});
