class LoginPage {
  constructor(page) {
    this.page = page;
    this.url = 'https://homehealth.medocity.com/login';
    this.usernameInput = page.locator('#userName');
    this.passwordInput = page.locator('#inputPassword');
    this.signInButton = page.locator('button.btn-signIn');
    this.errorMessage = page.locator('.error.text-danger');
    this.alertMessage = page.locator('[role="alert"]');
    this.forgotPasswordLink = page.locator('a:has-text("Forgot your password?")');
    this.dashboardUrl = '**/platform/**';
  }

  async goto() {
    await this.page.goto(this.url, { waitUntil: 'domcontentloaded', timeout: 30000 });
    await this.page.waitForTimeout(2000);
  }

  async enterUsername(username) {
    await this.usernameInput.fill(username);
  }

  async enterPassword(password) {
    await this.passwordInput.fill(password);
  }

  async clickSignIn() {
    await this.signInButton.click();
  }

  async login(username, password) {
    await this.enterUsername(username);
    await this.enterPassword(password);
    await this.clickSignIn();
  }

  async isSignInButtonEnabled() {
    return this.signInButton.isEnabled();
  }

  async getErrorMessage() {
    if (await this.errorMessage.isVisible().catch(() => false)) {
      return this.errorMessage.textContent();
    }
    return null;
  }

  async getAlertMessage() {
    if (await this.alertMessage.isVisible().catch(() => false)) {
      return this.alertMessage.textContent();
    }
    return null;
  }

  async getCurrentUrl() {
    return this.page.url();
  }

  async waitForDashboard() {
    await this.page.waitForURL(this.dashboardUrl, { timeout: 15000 });
    await this.page.waitForTimeout(3000);
  }

  async waitForResponse() {
    await this.page.waitForTimeout(3000);
  }

  async isAlertVisible() {
    return this.alertMessage.isVisible().catch(() => false);
  }
}

module.exports = { LoginPage };
