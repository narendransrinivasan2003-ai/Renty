# Renty Security & Vulnerability Testing (300 Test Cases)

Authorized, non-destructive security verification suite covering **300 unique OWASP & Mobile security test cases** across Renty's `backend/*.php`, `web/`, and `Renty/` iOS codebase, generating an Excel report (`security-tests/reports/renty-security-report.xlsx`).

## Setup & Run

```bash
cd security-tests
npm install
npm test
```

Optional environment variables:
- `BASE_URL` (default `http://127.0.0.1:8080/backend`)
- `WEB_URL` (default `http://127.0.0.1:5173`)
