class CreateAccountPage {
  constructor(page) {
    this.page = page;
    this.url = 'https://homehealth.medocity.com/create-account';

    // Text inputs — stable locators only
    this.userNameInput = page.locator('#userName');
    this.passwordInput = page.locator('[name="password"]');
    this.confirmPasswordInput = page.locator('[name="confirmPassword"]');
    this.firstNameInput = page.getByPlaceholder('First Name');
    this.lastNameInput = page.getByPlaceholder('Last Name');
    this.affiliationCodeInput = page.getByPlaceholder('Affiliation Code (Optional)');

    // Radio buttons — gender (no accessible name on page — use IDs, marked MANUAL_REVIEW_REQUIRED)
    this.genderMale = page.locator('#radio2');
    this.genderFemale = page.locator('#radio3');

    // Links
    this.signInLink = page.getByRole('link', { name: /already have an account/i });
    this.statusLink = page.getByRole('link', { name: /^status$/i });

    // Validation error indicators — filter by visible text, not sibling combinators
    this.userNameError = page.locator('#userName').locator('xpath=following-sibling::*[contains(@class,"error") or contains(@class,"text-danger")][1]');
    this.passwordError = page.locator('[name="password"]').locator('xpath=following-sibling::*[contains(@class,"error") or contains(@class,"text-danger")][1]');
    this.confirmPasswordError = page.locator('[name="confirmPassword"]').locator('xpath=following-sibling::*[contains(@class,"error") or contains(@class,"text-danger")][1]');
    this.firstNameError = page.getByPlaceholder('First Name').locator('xpath=following-sibling::*[contains(@class,"error") or contains(@class,"text-danger")][1]');
    this.lastNameError = page.getByPlaceholder('Last Name').locator('xpath=following-sibling::*[contains(@class,"error") or contains(@class,"text-danger")][1]');
    this.alertMessage = page.getByRole('alert');

    // Containers
    this.formContainer = page.locator('form');
  }

  async goto() {
    await this.page.goto(this.url, { waitUntil: 'domcontentloaded', timeout: 30000 });
    await this.formContainer.waitFor({ state: 'visible', timeout: 15000 });
  }

  async getFormFields() {
    return this.page.evaluate(() => {
      const fields = [];
      const elements = document.querySelectorAll('input, select, textarea, button');
      elements.forEach((el) => {
        fields.push({
          tag: el.tagName.toLowerCase(),
          type: el.type || '',
          id: el.id || '',
          name: el.name || '',
          placeholder: el.placeholder || '',
          className: el.className || '',
          ariaLabel: el.getAttribute('aria-label') || '',
          required: el.required,
          disabled: el.disabled,
          value: el.value || '',
          text: el.textContent?.trim().substring(0, 100) || '',
        });
      });
      return fields;
    });
  }

  async getPageLinks() {
    return this.page.evaluate(() => {
      const links = [];
      document.querySelectorAll('a[href]').forEach((a) => {
        links.push({
          text: a.textContent?.trim().substring(0, 100) || '',
          href: a.href,
          className: a.className || '',
        });
      });
      return links;
    });
  }

  async getPageHeadings() {
    return this.page.evaluate(() => {
      const headings = [];
      document.querySelectorAll('h1, h2, h3, h4, h5, h6').forEach((h) => {
        headings.push({
          tag: h.tagName.toLowerCase(),
          text: h.textContent?.trim().substring(0, 200) || '',
          className: h.className || '',
        });
      });
      return headings;
    });
  }

  async getLabels() {
    return this.page.evaluate(() => {
      const labels = [];
      document.querySelectorAll('label').forEach((l) => {
        labels.push({
          text: l.textContent?.trim().substring(0, 100) || '',
          htmlFor: l.htmlFor || '',
          className: l.className || '',
        });
      });
      return labels;
    });
  }

  async fillField(selector, value) {
    await this.page.locator(selector).fill(value);
  }

  async clickButton(selector) {
    await this.page.locator(selector).click();
  }

  async getCurrentUrl() {
    return this.page.url();
  }

  async fillAllRequiredFields({ email, password, firstName, lastName }) {
    // AngularJS ng-model requires input events to update model values.
    // Playwright fill() doesn't trigger AngularJS's digest cycle.
    const fields = [
      { locator: this.userNameInput, value: email },
      { locator: this.passwordInput, value: password },
      { locator: this.confirmPasswordInput, value: password },
      { locator: this.firstNameInput, value: firstName },
      { locator: this.lastNameInput, value: lastName },
    ];
    for (const { locator, value } of fields) {
      await locator.fill(value);
      await locator.dispatchEvent('input');
      await locator.dispatchEvent('change');
    }
  }

  async submitForm() {
    // AngularJS form — try to trigger ng-submit via scope, fallback to submit event.
    const submitted = await this.page.evaluate(() => {
      try {
        const form = document.querySelector('form');
        const scope = window.angular?.element(form)?.scope();
        if (scope) {
          // Find submit-related functions on scope
          const submitFn = ['createAccount', 'submit', 'register', 'signup', 'save']
            .find(fn => typeof scope[fn] === 'function');
          if (submitFn) {
            scope.$apply(() => scope[submitFn]());
            return true;
          }
          // Try submitting via the controller
          const ctrl = window.angular?.element(form)?.controller();
          if (ctrl) {
            const ctrlFn = ['createAccount', 'submit', 'register', 'signup', 'save']
              .find(fn => typeof ctrl[fn] === 'function');
            if (ctrlFn) {
              scope.$apply(() => ctrl[ctrlFn]());
              return true;
            }
          }
        }
      } catch (e) { /* ignore */ }
      // Fallback: dispatch submit event
      const form = document.querySelector('form');
      if (form) {
        form.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
        return true;
      }
      return false;
    });
    // Wait for any AJAX response
    await this.page.waitForLoadState('networkidle').catch(() => null);
  }

  async blurAllFields() {
    const fields = [
      this.userNameInput,
      this.passwordInput,
      this.confirmPasswordInput,
      this.firstNameInput,
      this.lastNameInput,
    ];
    for (const field of fields) {
      await field.blur();
    }
  }

  async getVisibleErrors() {
    const errors = [];
    const elements = await this.page.locator('[class*="error"]:not(:empty), [class*="text-danger"]:not(:empty)').all();
    for (const el of elements) {
      const visible = await el.isVisible().catch(() => false);
      if (!visible) continue;
      const text = await el.textContent().catch(() => '');
      if (text.trim()) errors.push(text.trim());
    }
    return errors;
  }

  async isFormValid() {
    const invalidFields = this.page.locator('[class*="ng-invalid"]:not(form)');
    const count = await invalidFields.count();
    return count === 0;
  }

  async getFieldCount() {
    return this.page.locator('input, select, textarea, button').count();
  }
}

module.exports = { CreateAccountPage };
