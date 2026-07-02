import { test, expect } from '@playwright/test';
import { LoginPage } from '../pages/LoginPage.js';

const VALID_USER = { username: 'lastpat@yopmail.com', password: 'Qwerty@12' };

test.describe('Login Page — Functional Tests', () => {

  test.beforeEach(async ({ page }) => {
    const loginPage = new LoginPage(page);
    await loginPage.goto();
  });

  test('TC-1: Successful login with valid credentials', async ({ page }) => {
    test.setTimeout(60000);
    const loginPage = new LoginPage(page);
    await loginPage.login(VALID_USER.username, VALID_USER.password);
    await page.waitForTimeout(3000);
    await expect(page).toHaveURL(/\/platform\//, { timeout: 20000 });
  });

  test('TC-2: Login with invalid password', async ({ page }) => {
    test.setTimeout(30000);
    const loginPage = new LoginPage(page);
    await loginPage.login(VALID_USER.username, 'WrongPassword123');
    await loginPage.waitForResponse();
    const url = await loginPage.getCurrentUrl();
    expect(url).toContain('/login');
  });

  test('TC-3: Login with invalid email format', async ({ page }) => {
    test.setTimeout(30000);
    const loginPage = new LoginPage(page);
    await loginPage.enterUsername('invalid-email');
    await loginPage.enterPassword('somepassword');
    await page.waitForTimeout(500);
    const enabled = await loginPage.isSignInButtonEnabled();
    expect(enabled).toBe(false);
  });

  test('TC-4: Login with empty fields', async ({ page }) => {
    test.setTimeout(30000);
    const loginPage = new LoginPage(page);
    const enabled = await loginPage.isSignInButtonEnabled();
    expect(enabled).toBe(false);
  });

});
