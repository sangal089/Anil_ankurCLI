// spec: specs/create-account-plan.md
// page-object: pages/CreateAccountPage.js
// generator-agent: playwright-test-generator (temperature 0.2)

import { test as base, expect } from '@playwright/test';
import { CreateAccountPage } from '../pages/CreateAccountPage.js';

// --- Custom Fixtures ---
// Provides a pre-navigated CreateAccountPage instance to every test.
// Eliminates repeated navigation + form wait in each test body.

const test = base.extend({
  createAccountPage: async ({ page }, use) => {
    const cap = new CreateAccountPage(page);
    await cap.goto();
    await use(cap);
  },
});

// --- Test Data ---

const TEST_DATA = {
  validEmail: `testuser_${Date.now()}@yopmail.com`,
  validPassword: 'Qwerty@12',
  weakPassword: '123',
  firstName: 'John',
  lastName: 'Doe',
  affiliationCode: 'AFF-2024',
  duplicateEmail: 'lastpat@yopmail.com',
  invalidEmail: 'notanemail',
  xssFirstName: '<script>alert(1)</script>',
  xssLastName: 'van der Berg',
};

// --- Helper: fill all required fields (including gender) ---
async function fillRequiredFields(cap, overrides = {}) {
  const data = { ...TEST_DATA, ...overrides };
  const fields = [
    { locator: cap.userNameInput, value: overrides.email || `user_${Date.now()}@yopmail.com` },
    { locator: cap.passwordInput, value: data.validPassword },
    { locator: cap.confirmPasswordInput, value: data.validPassword },
    { locator: cap.firstNameInput, value: data.firstName },
    { locator: cap.lastNameInput, value: data.lastName },
  ];
  for (const { locator, value } of fields) {
    await locator.fill(value);
    await locator.dispatchEvent('input');
    await locator.dispatchEvent('change');
  }
  // Gender radios have no accessible name — use IDs from explorer findings
  await cap.page.locator('#radio2').click();
}

// --- Tests ---

test.describe('Create Account Page — Functional Tests', () => {

  // TC-1: Successful Account Creation with All Fields
  test('TC-1: Successful account creation with all fields', async ({ page, createAccountPage: cap }) => {
    test.setTimeout(60000);

    // Fill all fields — dispatch input/change events for AngularJS ng-model
    const fields = [
      { locator: cap.userNameInput, value: TEST_DATA.validEmail },
      { locator: cap.passwordInput, value: TEST_DATA.validPassword },
      { locator: cap.confirmPasswordInput, value: TEST_DATA.validPassword },
      { locator: cap.firstNameInput, value: TEST_DATA.firstName },
      { locator: cap.lastNameInput, value: TEST_DATA.lastName },
      { locator: cap.affiliationCodeInput, value: TEST_DATA.affiliationCode },
    ];
    for (const { locator, value } of fields) {
      await locator.fill(value);
      await locator.dispatchEvent('input');
      await locator.dispatchEvent('change');
    }
    await cap.page.locator('#radio2').click();

    // Submit form
    await cap.submitForm();

    // Verify redirect away from create-account
    await expect(page).not.toHaveURL(/\/create-account/, { timeout: 20000 });
  });

  // TC-2: Successful Account Creation with Required Fields Only
  test('TC-2: Successful account creation with required fields only', async ({ page, createAccountPage: cap }) => {
    test.setTimeout(60000);

    // Fill required fields only (gender is required server-side)
    await fillRequiredFields(cap, { email: `requiredonly_${Date.now()}@yopmail.com` });

    // Leave affiliation code empty
    await cap.submitForm();

    // Verify redirect
    await expect(page).not.toHaveURL(/\/create-account/, { timeout: 20000 });
  });

  // TC-3: Validation — Empty Required Fields
  test('TC-3: Validation — empty required fields shows errors', async ({ createAccountPage: cap }) => {
    test.setTimeout(30000);

    // Leave all fields empty, trigger blur on each
    await cap.blurAllFields();

    // Attempt submission
    await cap.submitForm();

    // Verify required fields have ng-invalid-required class
    const requiredFields = [
      cap.userNameInput,
      cap.passwordInput,
      cap.confirmPasswordInput,
      cap.firstNameInput,
      cap.lastNameInput,
    ];

    let invalidCount = 0;
    for (const field of requiredFields) {
      const hasInvalid = await field.evaluate(
        (el) => el.classList.contains('ng-invalid-required')
      );
      if (hasInvalid) invalidCount++;
    }
    expect(invalidCount).toBeGreaterThan(0);
  });

  // TC-4: Validation — Invalid Email Format
  test('TC-4: Validation — invalid email format rejected by server', async ({ page, createAccountPage: cap }) => {
    test.setTimeout(30000);

    // Enter invalid email, fill other required fields
    const fields = [
      { locator: cap.userNameInput, value: TEST_DATA.invalidEmail },
      { locator: cap.passwordInput, value: TEST_DATA.validPassword },
      { locator: cap.confirmPasswordInput, value: TEST_DATA.validPassword },
      { locator: cap.firstNameInput, value: TEST_DATA.firstName },
      { locator: cap.lastNameInput, value: TEST_DATA.lastName },
    ];
    for (const { locator, value } of fields) {
      await locator.fill(value);
      await locator.dispatchEvent('input');
      await locator.dispatchEvent('change');
    }
    await cap.page.locator('#radio2').click();

    // Submit — server rejects invalid email
    await cap.submitForm();

    // Verify form stays on create-account (server rejected the invalid email)
    await expect(page).toHaveURL(/\/create-account/, { timeout: 10000 });
  });

  // TC-5: Validation — Password Mismatch
  test('TC-5: Validation — password mismatch rejected', async ({ createAccountPage: cap }) => {
    test.setTimeout(30000);

    // Enter different passwords
    await cap.userNameInput.fill(`mismatch_${Date.now()}@yopmail.com`);
    await cap.passwordInput.fill('Test@1234');
    await cap.confirmPasswordInput.fill('Test@5678');
    await cap.firstNameInput.fill(TEST_DATA.firstName);
    await cap.lastNameInput.fill(TEST_DATA.lastName);
    await cap.page.locator('#radio2').click();

    // Blur to trigger validation
    await cap.blurAllFields();

    // Verify confirm password has no-match validation error
    const hasNoMatch = await cap.confirmPasswordInput.evaluate(
      (el) => el.classList.contains('ng-invalid-no-match')
    );
    expect(hasNoMatch).toBe(true);
  });

  // TC-6: Validation — Weak Password
  test('TC-6: Validation — weak password rejected', async ({ createAccountPage: cap }) => {
    test.setTimeout(30000);

    // Enter weak password
    await cap.userNameInput.fill(`weak_${Date.now()}@yopmail.com`);
    await cap.passwordInput.fill(TEST_DATA.weakPassword);
    await cap.confirmPasswordInput.fill(TEST_DATA.weakPassword);
    await cap.firstNameInput.fill(TEST_DATA.firstName);
    await cap.lastNameInput.fill(TEST_DATA.lastName);
    await cap.page.locator('#radio2').click();

    // Blur to trigger validation
    await cap.blurAllFields();

    // Verify password field has minlength or pattern validation error
    const hasWeakPassword = await cap.passwordInput.evaluate(
      (el) => el.classList.contains('ng-invalid-minlength') || el.classList.contains('ng-invalid-pattern')
    );
    expect(hasWeakPassword).toBe(true);
  });

  // TC-7: Validation — Duplicate Email/Phone
  test('TC-7: Validation — duplicate email rejected', async ({ page, createAccountPage: cap }) => {
    test.setTimeout(30000);

    // Enter already-registered email
    await cap.userNameInput.fill(TEST_DATA.duplicateEmail);
    await cap.passwordInput.fill(TEST_DATA.validPassword);
    await cap.confirmPasswordInput.fill(TEST_DATA.validPassword);
    await cap.firstNameInput.fill(TEST_DATA.firstName);
    await cap.lastNameInput.fill(TEST_DATA.lastName);
    await cap.page.locator('#radio2').click();

    // Submit
    await cap.submitForm();

    // Verify stays on create-account page (duplicate rejected)
    await expect(page).toHaveURL(/\/create-account/, { timeout: 10000 });
  });

  // TC-8: Navigation — Sign In Link
  test('TC-8: Navigation — sign in link redirects to login', async ({ page, createAccountPage: cap }) => {
    test.setTimeout(30000);

    // Click Sign In link
    await cap.signInLink.click();

    // Verify redirect to login page
    await expect(page).toHaveURL(/\/login/, { timeout: 15000 });
    await expect(page.locator('#userName')).toBeVisible({ timeout: 10000 });
  });

  // TC-9: Navigation — Status Link
  test('TC-9: Navigation — status link opens status page', async ({ page, createAccountPage: cap }) => {
    test.setTimeout(30000);

    // Click Status link (opens in new tab)
    const [newPage] = await Promise.all([
      page.context().waitForEvent('page'),
      cap.statusLink.click(),
    ]);

    // Verify status page loaded
    await newPage.waitForLoadState('domcontentloaded');
    expect(newPage.url()).toContain('medocity.statuspage.io');
    await newPage.close();
  });

  // TC-10: Edge Case — Special Characters in Name Fields
  test('TC-10: Edge case — special characters in name fields handled gracefully', async ({ page, createAccountPage: cap }) => {
    test.setTimeout(30000);

    // Collect console errors before interaction
    const consoleErrors = [];
    page.on('console', (msg) => {
      if (msg.type() === 'error') consoleErrors.push(msg.text());
    });

    // Enter special characters / XSS payloads in name fields
    await cap.userNameInput.fill(`special_${Date.now()}@yopmail.com`);
    await cap.passwordInput.fill(TEST_DATA.validPassword);
    await cap.confirmPasswordInput.fill(TEST_DATA.validPassword);
    await cap.firstNameInput.fill(TEST_DATA.xssFirstName);
    await cap.lastNameInput.fill(TEST_DATA.xssLastName);
    await cap.page.locator('#radio2').click();

    // Submit
    await cap.submitForm();

    // Verify no XSS execution — no JS errors from our input
    const xssRelatedErrors = consoleErrors.filter(
      (e) => e.includes('alert') || e.includes('XSS') || e.includes('script')
    );
    expect(xssRelatedErrors).toHaveLength(0);

    // Verify form is still on the page (didn't crash)
    await expect(cap.formContainer).toBeVisible();
  });

});
