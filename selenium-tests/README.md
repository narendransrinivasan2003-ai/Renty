# Renty Web — Selenium E2E Test Suite

Automated end-to-end Selenium WebDriver suite in Node.js that tests the complete Renty web application and generates a formatted Excel analysis report (`.xlsx`).

## Setup

```bash
cd selenium-tests
npm install
```

## Run Tests

Make sure the web app (`npm --prefix ../web run dev` on `http://localhost:5173`) and XAMPP backend (`http://localhost/backend/`) are running, then run:

```bash
# Headless Chrome (default)
npm test

# Visible Chrome browser
HEADLESS=false npm test

# Custom URL (e.g. deployed URL)
APP_URL=http://localhost:5173 npm test
```

## Output

- **Excel Analysis Report**: `selenium-tests/reports/renty-e2e-report.xlsx` (contains `Summary` and `Test Results` sheets).
- **Failure Screenshots**: `selenium-tests/screenshots/` (saved automatically if any test case fails).
