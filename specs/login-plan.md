# SauceDemo — Login Module: Test Plan

## Overview
This test plan covers the **Login** module on [Saucedemo.com](https://www.saucedemo.com). The login page is the entry point for the application, allowing users to authenticate before accessing the inventory.

## Scope
- **URL**: https://www.saucedemo.com
- **Features covered**: Successful login, invalid login, empty field validation, logout flow
- **Priority**: 4 functional test cases covering happy path and negative scenarios

---

## Test Case 1: Successful Login with Valid Credentials
**Priority**: High  
**Module**: Login — Authentication

### Steps
1. Navigate to https://www.saucedemo.com
2. Enter valid username (`standard_user`)
3. Enter valid password (`secret_sauce`)
4. Click the Login button
5. Verify redirect to the inventory page

### Expected Outcome
- User is logged in successfully
- URL changes to `https://www.saucedemo.com/inventory.html`
- The inventory page title ("Products") is visible
- A logout menu option exists in the sidebar

### Failure Conditions
- Login button is disabled
- Page does not navigate after login
- Inventory page does not load

---

## Test Case 2: Login with Invalid Credentials
**Priority**: High  
**Module**: Login — Error Handling

### Steps
1. Navigate to https://www.saucedemo.com
2. Enter invalid username (`invalid_user`)
3. Enter invalid password (`wrong_password`)
4. Click the Login button
5. Verify error message is displayed

### Expected Outcome
- User stays on the login page
- Error message container is visible with text matching `Epic sadface: Username and password do not match`
- Error message has a close/dismiss button

### Failure Conditions
- User is logged in despite invalid credentials
- No error message displayed
- Error message is incorrect or misleading

---

## Test Case 3: Login with Empty Fields
**Priority**: Medium  
**Module**: Login — Validation

### Steps
1. Navigate to https://www.saucedemo.com
2. Leave username field empty
3. Leave password field empty
4. Click the Login button
5. Verify error message is displayed for empty username

### Expected Outcome
- User stays on the login page
- Error message reads `Epic sadface: Username is required`
- Error message is styled with an error indicator

### Failure Conditions
- User navigates away from login page
- No validation error shown
- Generic or different error message appears

---

## Test Case 4: Logout from the Application
**Priority**: Medium  
**Module**: Login — Session Management

### Steps
1. Navigate to https://www.saucedemo.com
2. Log in with valid credentials (`standard_user` / `secret_sauce`)
3. Open the sidebar menu (hamburger icon)
4. Click the Logout link
5. Verify redirect back to the login page

### Expected Outcome
- User is logged out successfully
- Sidebar closes after clicking Logout
- URL returns to `https://www.saucedemo.com`
- Login button and fields are visible again

### Failure Conditions
- Logout link is not present in sidebar
- Clicking Logout does not redirect
- User remains authenticated after logout

---

## Supporting Page Object Model

A dedicated Page Object Model class for the Login module is available at:
- **`pages/LoginPage.js`** — Page Object class with locators, action methods, and self-healing fallback strategies
- **`tests/login.spec.js`** — Test spec consuming the page object

## Healer Agent Strategy
The page object implements a self-healing locator pattern:
- **Primary locator**: Standard Playwright selectors (CSS, text)
- **Fallback locator**: Alternative selectors when primary fails (healer agent logic)
- **Retry mechanism**: Automatic retry with exponential backoff for flaky interactions
- **Error recovery**: Screenshot capture on failure with clear error context

## Assumptions
- User starts from a clean browser session (no cached session)
- Network connectivity to saucedemo.com is available
- Application is in its default state (no prior logins)
