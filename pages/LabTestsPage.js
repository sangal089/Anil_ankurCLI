class LabTestsPage {
  constructor(page) {
    this.page = page;
    this.searchInput = page.locator('input[placeholder*="Search tests"]');
    this.bookViaPhoneWidget = page.locator('[aria-label*="Phone Call"]');
    this.helplineNumber = page.getByText('18002122323').first();
    this.labTestsNavLink = page.locator('a').filter({ hasText: 'LAB TESTS' }).first();
  }

  async _retryGoto(url, options = {}) {
    const { waitUntil = 'domcontentloaded', timeout = 30000 } = options;
    for (let attempt = 1; attempt <= 3; attempt++) {
      try {
        await this.page.goto(url, { waitUntil, timeout });
        await this.page.waitForTimeout(3000);
        return;
      } catch (e) {
        if (attempt === 3) throw e;
        await this.page.waitForTimeout(3000 * attempt);
      }
    }
  }

  async goto() {
    await this._retryGoto('https://www.1mg.com', { timeout: 30000 });

    const overlay = this.page.locator('[class*="vsatOverlay"]').first();
    if (await overlay.isVisible().catch(() => false)) {
      const closeBtn = overlay.locator('button, [aria-label*="cross"]').first();
      if (await closeBtn.isVisible().catch(() => false)) {
        await closeBtn.click();
      } else {
        await this.page.keyboard.press('Escape');
      }
      await this.page.waitForTimeout(1000);
    }

    await this.labTestsNavLink.waitFor({ state: 'visible', timeout: 10000 });
    await this.labTestsNavLink.click();
    await this.page.waitForURL('**/labs', { timeout: 10000 });
    await this.page.waitForTimeout(3000);
  }

  async clickFullBodyPackages() {
    await this._retryGoto('https://www.1mg.com/labs/tests?test_type=package&browse_by=health-categories&browse_by_id=full-body-check-up-62');
  }

  async clickThyroidCategory() {
    await this._retryGoto('https://www.1mg.com/labs/tests?test_type=test&browse_by=health-categories&browse_by_id=Thyroid-Tests-83');
  }

  async clickBookViaPhone() {
    await this.bookViaPhoneWidget.click();
    await this.page.waitForTimeout(2000);
  }

  async searchTest(testName) {
    await this.searchInput.click();
    await this.searchInput.fill(testName);
    await this.page.waitForTimeout(3000);
  }

  async getUrl() {
    return this.page.url();
  }

  async getPackageCardsCount() {
    return this.page.locator('a[href*="/labs/test/"]').count();
  }
}

module.exports = { LabTestsPage };
