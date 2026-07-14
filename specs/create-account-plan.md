# Medocity Create Account — Test Plan

## Overview
This test plan covers the **Create Account** module on [Medocity HomeHealth](https://homehealth.medocity.com/create-account). The page allows new users to register by providing email/phone, password, name, gender, and optional affiliation code before accessing the platform.

## Scope
- **URL**: https://homehealth.medocity.com/create-account
- **Framework**: AngularJS (ng-model bindings, no visible labels/buttons — inputs driven by placeholder text and name attributes)
- **Features covered**: Field-level validation, happy-path registration, password rules, duplicate detection, navigation links
- **Priority**: 10 test cases — happy path, validation, edge cases, error handling, navigation

## Explorer Agent Findings (Temperature 0.0 — Reviewed)
| # | Element | Locator | Type | Required | Rating |
|---|---------|---------|------|----------|--------|
| 1 | Email or Phone Number | `#userName` | text | Yes | PASS |
| 2 | Password | `[name="password"]` | password | Yes | PASS |
| 3 | Confirm Password | `[name="confirmPassword"]` | password | Yes | PASS |
| 4 | First Name | `getByPlaceholder('First Name')` | text | Yes | PASS |
| 5 | Last Name | `getByPlaceholder('Last Name')` | text | Yes | PASS |
| 6 | Gender — Male | `getByRole('radio', { name: /male/i })` | radio | No | PASS |
| 7 | Gender — Female | `getByRole('radio', { name: /female/i })` | radio | No | PASS |
| 8 | Affiliation Code | `getByPlaceholder('Affiliation Code (Optional)')` | text | No | PASS |

**Links**: "Already have an account? Sign In" → `/login` | "Status" → `medocity.statuspage.io`
**Headings**: 0 | **Labels**: 0 | **Selects**: 0 | **Textareas**: 0 | **Buttons**: 0 (form submits on last field or via Angular binding)

---

## Test Case 1: Successful Account Creation with All Fields
**Priority**: High
**Module**: Create Account — Happy Path

### Steps
1. Navigate to `https://homehealth.medocity.com/create-account`
2. Enter a valid email address in the **Email or Phone Number** field (`#userName`)
3. Enter a valid password in the **Password** field (`[name="password"]`) — minimum 8 characters, upper + lower + digit + special
4. Enter the same password in the **Confirm Password** field (`[name="confirmPassword"]`)
5. Enter a first name in the **First Name** field (`[placeholder="First Name"]`)
6. Enter a last name in the **Last Name** field (`[placeholder="Last Name"]`)
7. Select a gender option (`getByRole('radio', { name: /male/i })` or `getByRole('radio', { name: /female/i })`)
8. Enter a valid affiliation code in the **Affiliation Code** field (`[placeholder="Affiliation Code (Optional)"]`)
9. Trigger form submission (enter key on last field or Angular model update)
10. Verify the page navigates away from `/create-account`

### Expected Outcome
- User is redirected to the login page or a confirmation/success page
- URL no longer contains `/create-account`
- No validation errors are displayed

### Failure Conditions
- Form does not submit
- Validation error appears on any required field
- User remains on `/create-account` after submission

---

## Test Case 2: Successful Account Creation with Required Fields Only
**Priority**: High
**Module**: Create Account — Happy Path (Minimal)

### Steps
1. Navigate to `https://homehealth.medocity.com/create-account`
2. Enter a valid email in `#userName`
3. Enter a valid password in `[name="password"]`
4. Enter the same password in `[name="confirmPassword"]`
5. Enter a first name in `[placeholder="First Name"]`
6. Enter a last name in `[placeholder="Last Name"]`
7. Leave gender radios unselected
8. Leave affiliation code empty
9. Trigger form submission
10. Verify redirect away from `/create-account`

### Expected Outcome
- Account is created successfully without gender or affiliation code
- User is redirected to login or confirmation page

### Failure Conditions
- Form rejects submission due to unselected gender (if required server-side)
- Affiliation code field blocks submission despite being optional

---

## Test Case 3: Validation — Empty Required Fields
**Priority**: High
**Module**: Create Account — Field Validation

### Steps
1. Navigate to `https://homehealth.medocity.com/create-account`
2. Leave all fields empty
3. Click or tab through every field to trigger blur events
4. Attempt form submission
5. Verify each required field shows a validation error

### Expected Outcome
- Email/Phone, Password, Confirm Password, First Name, Last Name all display required-field errors
- Form does not submit
- Error messages are visible and associated with each field

### Failure Conditions
- Form submits with empty fields
- Some required fields do not show validation errors
- Generic error message appears instead of per-field errors

---

## Test Case 4: Validation — Invalid Email Format
**Priority**: High
**Module**: Create Account — Input Validation

### Steps
1. Navigate to `https://homehealth.medocity.com/create-account`
2. Enter an invalid email format in `#userName` (e.g. `notanemail`, `user@`, `@domain.com`, `user@.com`)
3. Fill all other required fields with valid data
4. Trigger form submission or blur the email field
5. Verify email-specific validation error appears

### Expected Outcome
- Invalid email formats are rejected with a clear error message
- Error text indicates expected email format
- Other fields retain their valid values

### Failure Conditions
- Invalid email is accepted by the form
- No error message shown for malformed email
- Error message is generic (not email-specific)

---

## Test Case 5: Validation — Password Mismatch
**Priority**: High
**Module**: Create Account — Password Confirmation

### Steps
1. Navigate to `https://homehealth.medocity.com/create-account`
2. Enter a valid password in `[name="password"]` (e.g. `Test@1234`)
3. Enter a different password in `[name="confirmPassword"]` (e.g. `Test@5678`)
4. Fill all other required fields with valid data
5. Trigger form submission or blur the confirm password field
6. Verify password mismatch error appears

### Expected Outcome
- Error message indicates passwords do not match
- Form does not submit
- Password field retains its value; confirm password may be cleared

### Failure Conditions
- Form accepts mismatched passwords
- No error shown for password mismatch
- Error message is unclear or missing

---

## Test Case 6: Validation — Weak Password
**Priority**: Medium
**Module**: Create Account — Password Strength

### Steps
1. Navigate to `https://homehealth.medocity.com/create-account`
2. Enter a weak password in `[name="password"]` (e.g. `123`, `abc`, `password`)
3. Enter the same weak password in `[name="confirmPassword"]`
4. Fill all other required fields with valid data
5. Trigger form submission or blur the password field
6. Verify password strength validation error appears

### Expected Outcome
- Weak password is rejected with error indicating minimum requirements
- Error mentions: minimum length, uppercase, lowercase, digit, special character requirements
- Form does not submit

### Failure Conditions
- Weak password is accepted
- No password strength feedback shown
- Validation rules are not communicated to user

---

## Test Case 7: Validation — Duplicate Email/Phone
**Priority**: High
**Module**: Create Account — Duplicate Detection

### Steps
1. Navigate to `https://homehealth.medocity.com/create-account`
2. Enter an email/phone that is already registered in `#userName`
3. Fill all other required fields with valid data
4. Trigger form submission
5. Verify duplicate-account error appears

### Expected Outcome
- Error message indicates the email/phone is already registered
- User is not redirected; remains on create-account page
- Suggestion to sign in instead may be shown

### Failure Conditions
- Duplicate account is created without error
- Generic error message without email/phone context
- User is redirected despite duplicate

---

## Test Case 8: Navigation — Sign In Link
**Priority**: Medium
**Module**: Create Account — Navigation

### Steps
1. Navigate to `https://homehealth.medocity.com/create-account`
2. Locate the **"Already have an account? Sign In"** link
3. Click the link
4. Verify redirect to the login page

### Expected Outcome
- User is navigated to `https://homehealth.medocity.com/login`
- Login page loads with email and password fields visible
- Page title or heading confirms login page

### Failure Conditions
- Link does not navigate
- Link points to wrong URL
- Login page fails to load

---

## Test Case 9: Navigation — Status Link
**Priority**: Low
**Module**: Create Account — External Links

### Steps
1. Navigate to `https://homehealth.medocity.com/create-account`
2. Locate the **"Status"** link
3. Click the link
4. Verify navigation to `https://medocity.statuspage.io/`

### Expected Outcome
- Status page loads in the current tab or a new tab
- Page displays Medocity system status information

### Failure Conditions
- Link is broken or returns 404
- Link does not open statuspage.io
- Status page shows incorrect information

---

## Test Case 10: Edge Case — Special Characters in Name Fields
**Priority**: Medium
**Module**: Create Account — Input Sanitization

### Steps
1. Navigate to `https://homehealth.medocity.com/create-account`
2. Enter special characters in **First Name** field (e.g. `<script>alert(1)</script>`, `O'Brien`, `José`, `名前`)
3. Enter special characters in **Last Name** field (e.g. `Smith-Jones`, `van der Berg`, `Müller`)
4. Fill all other required fields with valid data
5. Trigger form submission
6. Verify form handles special characters gracefully

### Expected Outcome
- No XSS execution or JavaScript errors in console
- Form either accepts the names or shows a clear validation error
- No script injection or HTML rendering in the page

### Failure Conditions
- XSS payload executes in the browser
- Form crashes or shows unhandled error
- Special characters cause data loss or corruption

---

## Supporting Page Object Model

A dedicated Page Object Model class for the Create Account module is available at:
- **`pages/CreateAccountPage.js`** — Page Object class with locators and action methods
- **`tests/create-account-explore.spec.js`** — Explorer test spec (temperature 0.0)

## Locators Reference (Reviewed — No Positional Selectors)

| Field | Primary Locator | Fallback Locator |
|-------|----------------|-----------------|
| Email or Phone | `#userName` | `[name="userName"]` |
| Password | `[name="password"]` | `getByPlaceholder('Password')` |
| Confirm Password | `[name="confirmPassword"]` | `getByPlaceholder('Confirm Password')` |
| First Name | `getByPlaceholder('First Name')` | `[name="firstName"]` (if added) |
| Last Name | `getByPlaceholder('Last Name')` | `[name="lastName"]` (if added) |
| Gender — Male | `getByRole('radio', { name: /male/i })` | MANUAL_REVIEW_REQUIRED |
| Gender — Female | `getByRole('radio', { name: /female/i })` | MANUAL_REVIEW_REQUIRED |
| Affiliation Code | `getByPlaceholder('Affiliation Code (Optional)')` | `[name="affiliationCode"]` (if added) |

## Assumptions
- User starts from a clean browser session (no cached session or prior registration)
- Network connectivity to homehealth.medocity.com is available
- Application is in its default state (no prior registrations for duplicate test email)
- AngularJS form validates on blur and on submission attempt
- No CAPTCHA or rate-limiting blocks automated registration attempts
- The form has no hidden fields or JavaScript-only submission handlers beyond Angular bindings
