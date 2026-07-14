import { test, expect } from '@playwright/test';
import { CreateAccountPage } from '../pages/CreateAccountPage.js';

// Temperature 0.0 — deterministic exploration, no randomness, no waitForTimeout

test.describe('Create Account Page — Explorer Agent (Temperature 0.0)', () => {

  test('Explore all fields, locators, and interactive elements', async ({ page }) => {
    test.setTimeout(60000);
    const createAccountPage = new CreateAccountPage(page);

    // Step 1: Navigate to create-account page
    await createAccountPage.goto();
    await expect(page).toHaveURL(/\/create-account/, { timeout: 20000 });
    await page.locator('form').waitFor({ state: 'visible', timeout: 15000 });

    // Step 2: Capture page title
    const title = await page.title();
    console.log(`\n========== PAGE TITLE ==========`);
    console.log(`Title: ${title}`);

    // Step 3: Capture all headings
    const headings = await createAccountPage.getPageHeadings();
    console.log(`\n========== PAGE HEADINGS (${headings.length}) ==========`);
    headings.forEach((h, i) => {
      console.log(`  [${i + 1}] <${h.tag}> "${h.text}" class="${h.className}"`);
    });

    // Step 4: Capture all labels
    const labels = await createAccountPage.getLabels();
    console.log(`\n========== FORM LABELS (${labels.length}) ==========`);
    labels.forEach((l, i) => {
      console.log(`  [${i + 1}] "${l.text}" for="${l.htmlFor}" class="${l.className}"`);
    });

    // Step 5: Capture all form fields (input, select, textarea, button)
    const fields = await createAccountPage.getFormFields();
    console.log(`\n========== FORM FIELDS (${fields.length}) ==========`);
    fields.forEach((f, i) => {
      console.log(`  [${i + 1}] <${f.tag}> type="${f.type}" id="${f.id}" name="${f.name}" placeholder="${f.placeholder}" aria-label="${f.ariaLabel}" required=${f.required} disabled=${f.disabled} class="${f.className}"`);
      if (f.text) console.log(`       text: "${f.text}"`);
    });

    // Step 6: Capture all links
    const links = await createAccountPage.getPageLinks();
    console.log(`\n========== PAGE LINKS (${links.length}) ==========`);
    links.forEach((l, i) => {
      console.log(`  [${i + 1}] "${l.text}" href="${l.href}" class="${l.className}"`);
    });

    // Step 7: Identify locator strategies for each interactive element
    console.log(`\n========== LOCATOR STRATEGIES ==========`);
    fields.forEach((f, i) => {
      const strategies = [];
      if (f.id && !f.id.match(/^el\d+$/)) strategies.push(`#${f.id}`);
      if (f.name) strategies.push(`[name="${f.name}"]`);
      if (f.placeholder) strategies.push(`[placeholder="${f.placeholder}"]`);
      if (f.ariaLabel) strategies.push(`[aria-label="${f.ariaLabel}"]`);
      if (strategies.length === 0) strategies.push(`<${f.tag}> (no stable locator — MANUAL_REVIEW_REQUIRED)`);
      console.log(`  [${i + 1}] <${f.tag}> id="${f.id}" => Locators: ${strategies.join(' | ')}`);
    });

    // Step 8: Capture full page snapshot for reference
    const snapshot = await page.content();
    const snapshotLength = snapshot.length;
    console.log(`\n========== PAGE SNAPSHOT ==========`);
    console.log(`  HTML length: ${snapshotLength} characters`);

    // Step 9: Verify page is accessible and all elements are visible
    console.log(`\n========== VISIBILITY CHECK ==========`);
    for (const f of fields) {
      let selector = '';
      if (f.id && !f.id.match(/^el\d+$/)) selector = `#${f.id}`;
      else if (f.name) selector = `[name="${f.name}"]`;
      else continue;

      const locator = page.locator(selector);
      await locator.waitFor({ state: 'attached', timeout: 5000 }).catch(() => null);
      const visible = await locator.isVisible().catch(() => false);
      const enabled = await locator.isEnabled().catch(() => false);
      console.log(`  ${selector} => visible: ${visible}, enabled: ${enabled}`);
    }

    // Step 10: Summary
    const inputCount = fields.filter(f => f.tag === 'input').length;
    const selectCount = fields.filter(f => f.tag === 'select').length;
    const textareaCount = fields.filter(f => f.tag === 'textarea').length;
    const buttonCount = fields.filter(f => f.tag === 'button').length;

    console.log(`\n========== EXPLORATION SUMMARY ==========`);
    console.log(`  URL: ${await createAccountPage.getCurrentUrl()}`);
    console.log(`  Title: ${title}`);
    console.log(`  Headings: ${headings.length}`);
    console.log(`  Labels: ${labels.length}`);
    console.log(`  Inputs: ${inputCount}`);
    console.log(`  Selects: ${selectCount}`);
    console.log(`  Textareas: ${textareaCount}`);
    console.log(`  Buttons: ${buttonCount}`);
    console.log(`  Links: ${links.length}`);
    console.log(`  Total interactive fields: ${fields.length}`);
    console.log(`=========================================\n`);

    // Hard assertions — page must have loaded with form elements
    await expect(page.locator('form')).toBeVisible({ timeout: 10000 });
    expect(fields.length).toBeGreaterThan(0);
  });
});
