# AGENTS.md — Anil_ankurCLI

Minimal Playwright e2e test project (no app code). Single package, CommonJS, no TypeScript, no linter, no formatter, no build step.

## Commands (no npm scripts — use npx directly)

| Action | Command |
|---|---|
| Run all tests (3 browsers) | `npx playwright test` |
| Single browser | `npx playwright test --project=chromium` |
| Headed mode | `npx playwright test --headed` |
| Debug (inspector) | `npx playwright test --debug` |
| UI mode | `npx playwright test --ui` |
| Single file | `npx playwright test tests/example.spec.js` |
| View report | `npx playwright show-report` |
| Install browsers | `npx playwright install` |

## CI (`.github/workflows/playwright.yml`)

- Triggers: push/PR to `main` or `master`.
- `npm ci` → `npx playwright install --with-deps` → `npx playwright test`.
- On CI: retries=2, workers=1, `forbidOnly` enforced.
- 60-min timeout, HTML report uploaded as artifact (30-day retention).

## Project layout

```
playwright.config.js   — 3 browser projects (chromium, firefox, webkit)
tests/example.spec.js  — starter test (playwright.dev)
```

## Notes

- No `package.json` scripts exist. Run everything via `npx playwright ...`.
- Tests use ES module `import` syntax; package is `"type": "commonjs"` (Playwright handles this).
- After fresh clone: `npm ci && npx playwright install --with-deps`.
- Trace on first retry only; HTML reporter.
