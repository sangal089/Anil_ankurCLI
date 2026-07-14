# 1mg.com — Lab Tests Module: Test Plan

## Overview
This test plan covers the **Lab Tests** tab on [1mg.com](https://www.1mg.com/labs). The module allows users to browse, search, and book diagnostic lab tests and health packages with home sample collection.

## Scope
- **URL**: https://www.1mg.com/labs
- **Features covered**: Search, category browsing, quick-action widgets, health-category filtering, radiology section, cart flow
- **Priority**: Top 4 high-priority test cases listed below

---

## Test Case 1: Search for a Lab Test by Name
**Priority**: High  
**Module**: Lab Tests — Search

### Steps
1. Navigate to https://www.1mg.com/labs
2. Locate the search input with placeholder "Search tests or full body checkups"
3. Type a valid test name (e.g. "Lipid Profile")
4. Wait for autocomplete suggestions to appear
5. Click on the first matching suggestion
6. Verify the user is redirected to the test detail page

### Expected Outcome
- Autocomplete dropdown appears with matching results
- Clicking a result navigates to test detail page (URL contains `/labs/test/`)
- Test name, price, and "Add to Cart" / "Book Now" button are visible

### Failure Conditions
- No autocomplete suggestions appear for valid input
- Clicking a suggestion does not navigate
- Test detail page shows error or incorrect test

---

## Test Case 2: Browse Full Body Checkup Packages via Health Category
**Priority**: High  
**Module**: Lab Tests — Category Navigation

### Steps
1. Navigate to https://www.1mg.com/labs
2. In the "Find tests & packages for your needs" section, click **"Full Body Packages"**
3. Wait for the category listing page to load
4. Verify the page title/heading indicates "Full Body Checkup" packages
5. Verify at least one package card is displayed with:
   - Package name
   - Lab name (e.g. "Tata 1mg Labs")
   - Price (discounted + original)
   - "Add" or "Book Now" button

### Expected Outcome
- Page filters to display only Full Body Checkup packages
- URL contains `test_type=package&browse_by=health-categories&browse_by_id=full-body-check-up-62`
- Package cards render with pricing and CTA

### Failure Conditions
- Empty results shown for a valid category
- Package cards missing price or CTA button
- URL does not reflect the selected category

---

## Test Case 3: Quick Action — Book via Phone Call
**Priority**: High  
**Module**: Lab Tests — Hero Widgets

### Steps
1. Navigate to https://www.1mg.com/labs
2. In the hero section below the search bar, locate the **"Book via Phone Call"** card
3. Click on the card
4. Verify that a phone number (18002122323) or a call dialog/popup is displayed
5. (If a popup appears) Verify the popup contains the helpline number and can be dismissed

### Expected Outcome
- Clicking the widget reveals the customer support number
- Number matches `18002122323` (as seen in the page footer)

### Failure Conditions
- Widget does not respond to click
- No phone number displayed after interaction
- Incorrect phone number shown

---

## Test Case 4: Filter Lab Tests by Health Category — Thyroid Tests
**Priority**: High  
**Module**: Lab Tests — Health Category Filters

### Steps
1. Navigate to https://www.1mg.com/labs
2. Scroll to the **"Tests and packages for your health needs"** section
3. Click on **"Thyroid"** category card
4. Wait for the filtered listing page to load
5. Verify the page heading includes "Thyroid"
6. Verify at least one test card is displayed with:
   - Test name containing "Thyroid" or "T3", "T4", "TSH"
   - Lab name
   - Price
   - CTA button

### Expected Outcome
- Page filters to Thyroid-related tests
- URL contains `browse_by_id=Thyroid-Tests-83`
- Test cards are relevant to thyroid profiling

### Failure Conditions
- Non-thyroid tests appear in results
- Empty results page shown
- URL parameter incorrect or missing

---

## Supporting Page Object Model

A dedicated Page Object Model class for the Lab Tests module is available at:
- **`pages/LabTestsPage.js`** — Page Object class with locators and action methods
- **`tests/lab-tests.spec.js`** — Test spec consuming the page object

## Assumptions
- User starts from a clean browser session (no cached login/address)
- Network connectivity to 1mg.com is available
- Site language is English
