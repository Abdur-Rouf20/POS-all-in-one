# POS UI Automation — Phase 9

Playwright UI regression foundation for the existing POS application.

## Prerequisites

- Node.js 20 or newer
- Docker Desktop running
- Existing POS Docker Compose stack available at `http://localhost:3000`
- API available at `http://localhost:5000`
- An existing Owner account; optional existing Salesman account

## First-time setup (PowerShell)

From the repository root:

```powershell
cd tests/ui
Copy-Item .env.example .env
notepad .env
npm install
npx playwright install chromium
```

Set `POS_OWNER_EMAIL` and `POS_OWNER_PASSWORD` in `tests/ui/.env`; set `POS_SALESMAN_EMAIL` and `POS_SALESMAN_PASSWORD` to run Salesman-specific coverage. Do not commit this file.

## Run the application

In a separate PowerShell window, from the repository root:

```powershell
docker compose up -d --build
docker compose ps
```

Wait until the frontend and API are ready. Confirm `http://localhost:3000` opens and `http://localhost:5000/api/health` returns `{"status":"ok","service":"pos-api"}`.

## Run tests

From `tests/ui`:

```powershell
npm test
```

Useful commands:

```powershell
npm run test:smoke
npm run test:headed
npm run test:ui
npm run report
```

The Playwright config limits execution to two workers to reduce contention while parallel tests create inventory and financial records.

## Current UI regression coverage

- Frontend reachability
- Backend health endpoint
- Valid Owner login
- Invalid login error handling
- Owner logout
- Owner and Salesman navigation and role access
- Category, product, branch and Salesman account management
- Stock receiving and Owner/Salesman cost visibility
- Invoice creation, editing, search, payment validation and customer linking
- Money receipts, customer ledger and notification-consent eligibility
- Partial sales returns and both due-adjustment and mixed-refund settlement
- Expense create, filter, edit and delete
- Dashboard/report filters and CSV exports
- Store settings preview and save/restore

The workflow tests create records and change financial/inventory data. Values are uniquely named per run, but not every business record can be deleted through the application; run the suite only against an isolated, disposable test database. Notification tests verify eligibility and deliberately do not queue messages.

## Reports and evidence

- HTML report: `tests/ui/playwright-report/index.html`
- JUnit XML: `tests/ui/test-results/junit.xml`
- Screenshots, traces and videos for failed tests: `tests/ui/test-results/artifacts/`

Open the HTML report with `npm run report`.

## Important safety notes

- Configure `BASE_URL` and `API_BASE_URL` to an isolated test deployment and disposable database. Do not point the suite at production or a shared live POS database.
- The suite uses the application UI for test data setup and does not rely on fixed seeded customer/product IDs. Owner and Salesman credentials are read from `.env`.
- Some created records (for example invoices, returns and stock batches) have no UI delete flow and remain until the test database is reset.
- Never put credentials in test source code or commit `.env`.
