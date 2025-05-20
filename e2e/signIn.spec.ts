import { test, expect, type Page } from '@playwright/test';

const BASE_URL = 'http://localhost:3000';

async function signIn(page: Page) {
  await page.goto(BASE_URL);

  await page.getByTestId('email-input').fill('admin');
  await page.getByTestId('password-input').fill('wayvo123!');
  await page.getByTestId('sign-in-button').click();
}

test('has title', async ({ page }) => {
  await page.goto(BASE_URL);

  await expect(page).toHaveTitle(/Wayvo/);
});

test('signIn', async ({ page }) => {
  await signIn(page);

  await expect(page).toHaveTitle(/AD Summary/);
});

test('navigate to /cdm/config/ad-summary', async ({ page }) => {
  await signIn(page);

  await expect(page.getByTestId('/cdm/config/ad-summary')).toBeVisible();
  await page.getByTestId('/cdm/config/ad-summary').click();

  await expect(page).toHaveTitle(/AD Summary/);

  await page.getByTestId('saved-search-button').click();

  await page.getByTestId('saved-view-item-01JPQX81DHY61V78F4F5E12JKC').click();

  await page.getByTestId('pivot-cell-5-5').click();

  await expect(page).toHaveTitle(/AD Item Summary/);

  await page.waitForTimeout(1000);

  await page.getByTestId('search-input').click();

  // await page.waitForTimeout(100);

  await expect(page.getByTestId('combobox-item-sourceItemCode')).toBeAttached();
  await page.getByTestId('combobox-item-sourceItemCode').click();
  await page.getByTestId('text-input').fill('75654');
  await page.getByTestId('search-button').click();
  await page.waitForTimeout(1000);

  await expect(page.getByTestId('ad-item-summary-link-143970854')).toBeVisible();
  await page.getByTestId('ad-item-summary-link-143970854').click();

  await page.waitForTimeout(1000);

  await expect(page).toHaveTitle(/75654 - DUKE LIGHT MAYONNAISE/);

  await page.getByTestId('back-to-ad-item-summary').click();

  await expect(page).toHaveTitle(/AD Item Summary/);

  await page.getByTestId('back-to-ad-summary').click();

  await expect(page).toHaveTitle(/AD Summary/);
});
