# Renty API — Baseline & Load Testing

Simulates **100 concurrent virtual users** running continuously for **1 minute** (`60s`) against the Renty backend API and generates an Excel (`.xlsx`) performance analysis report.

## Setup

```bash
cd load-tests
npm install
```

## Run Load Test

```bash
# Default: 100 virtual users for 60 seconds against http://localhost/backend
npm test

# Custom configuration
VUS=100 DURATION_SEC=60 BASE_URL=http://localhost/backend npm test
```

## Output

- **Console**: Requests per second (RPS), total requests, and Average / Min / Max / p95 response times.
- **Excel Report**: `load-tests/reports/renty-load-test-report.xlsx` (`Summary` and `Endpoint Breakdown` sheets).
