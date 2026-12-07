# KM100 / MacroSync — System Map

> Verified by inspection on 2026-12-02 against `main @ eb60bc5` (working tree clean except these docs).
> Static inspection + live MySQL/Laravel checks. No application source was modified.

## 1. Repository layout

```
KM100/
├─ BACKEND/                  Laravel 11 API (PHP 8.3)
│  ├─ app/
│  │  ├─ Console/Commands/    CreateAdmin, Import/ExportSupabase, ValidateDataMigration (legacy)
│  │  ├─ Http/
│  │  │  ├─ Controllers/Api/  HealthCheckController
│  │  │  ├─ Controllers/Api/V1/ Auth, Employee, File, Gemini, Ocr, Receipt, SystemStats
│  │  │  ├─ Middleware/       GzipApiResponse
│  │  │  ├─ Requests/V1/      Login, Store/Update Receipt, BulkDelete, Store/Update Employee
│  │  │  └─ Resources/V1/     ReceiptResource, UserResource
│  │  ├─ Models/              BaseReceipt + 12 concrete models + User
│  │  ├─ Services/            Auth, Receipt, Employee, FileStorage, Gemini, Ocr
│  │  └─ Providers/
│  ├─ bootstrap/app.php       middleware + JSON exception rendering
│  ├─ config/                 cors.php, sanctum.php, services.php, ...
│  ├─ database/migrations/    8 migrations (all Ran)
│  ├─ database/seeders/       Admin, Employee, MockFolderData, DevelopmentReceipt, Database
│  ├─ routes/api.php          36 routes under /api + /api/v1
│  ├─ storage/app/migration/  Supabase/MySQL cutover dumps + JSON export
│  └─ tests/                  13 files, 60 tests (PHPUnit)
├─ FRONTEND/                 React 19 + Vite 6 SPA
│  ├─ src/
│  │  ├─ App.jsx             ~2.9k lines / 116 KB orchestrator
│  │  ├─ main.jsx            React root + ErrorBoundary (cache/SW hard reset)
│  │  ├─ components/         admin, auth, brand, common, documents, employee, navigation
│  │  ├─ constants/          receiptTypes (15 types), employeeConfig, calendar,
│  │  │                      branding (per-establishment palettes), brandLogos (SVG)
│  │  ├─ services/           api, backendAdapter, cacheService, dataMapper,
│  │  │                      excelService, imageService, ocrService, supabase (stub)
│  │  └─ styles/themeStyles.js (83 KB, light theme, brand palette per establishment)
│  ├─ vite.config.js         RN→RN-Web alias, manual vendor chunks, dev proxy :5000
│  ├─ vercel.json            SPA rewrite to index.html
│  └─ dist/                  built assets (gitignored)
├─ start-all.bat / start-backend.bat / start-frontend.bat
├─ transfer-supabase-to-mysql.bat (legacy migration)
└─ AGENTS.md, SYSTEM_MAP.md, README.md
```

## 2. How the pieces communicate

```
Browser (React SPA)
  │  localStorage: km100_auth_token, km100_current_user, petc_cache_v3_*
  │
  ├─ fetch → VITE_API_URL (default http://localhost:8000/api/v1)
  │      ├─ GET  /sanctum/csrf-cookie   (stateful cookie auth)
  │      ├─ Bearer token header          (employee/admin sessions)
  │      └─ ngrok-skip-browser-warning   (tunnel support)
  ▼
Laravel 11 /api/v1  (throttle:120/min authenticated)
  ├─ auth:sanctum middleware
  ├─ GzipApiResponse (gzip if body > 1 KB)
  ├─ services/ (AuthService, ReceiptService, EmployeeService, ...)
  ├─ MySQL 8.4 `km100` (22 tables)
  └─ Google Gemini Vision API (server-side key)
```

Every JSON response uses `{ success, data?, message? }`. Validation failures are 422 with `errors`; auth failures 401/403 rendered as JSON for `/api/*`.

## 3. Frontend architecture

- **`main.jsx`** mounts `<App />` inside an `ErrorBoundary` that offers "Clear Cache & Update App" (clears localStorage/sessionStorage/CacheStorage and unregisters service workers).
- **`App.jsx` owns essentially all state and behavior**: auth/session restore, employee management, data fetching/merging, filtering, sidebar context, OCR pipeline, create/update/delete, Excel export, notifications, modals.
- **Components are presentational**, driven by props:
  - `navigation/TopHeader`, `navigation/SidebarDirectory` (branch → category → year/month tree)
  - `documents/DocumentTableView`, `DocumentCardsView`, `DocumentViewerModal`, `AddDocumentModal` (111 KB — scan form + camera), `ConsumablesTableView`, `SalesIncomeCalendarView`, `ComputedIncomeView`, `RenameDocumentModal`
  - `auth/AuthPortalView` (employee vs admin portals), `admin/AdminPortalPage` (employee CRUD), `employee/EmployeeSessionModal`, `common/ConfirmActionModal`
- **Data access is layered**: `api.js` (transport + Sanctum) → `backendAdapter.js` (typed operations) → `App.jsx`. Only `backendAdapter` is called from UI code.
- **Mapping**: `dataMapper.js` converts snake_case rows to camelCase UI objects, repairs category/entity defaults, and is the only place that knows column names.
- **Caching**: `cacheService.js` keyed by user + branch (`petc_cache_v3_*`), stale-while-revalidate; `App.jsx` renders cache instantly then refreshes (60s focus throttle, 5-minute background timer).
- **Read behavior**: default fetch of `inventory_items` only; `fetchData(_, true)` queries all 12 tables and merges by `id`, dedicated rows overriding the mirror.
- **Desktop-only assumptions**: React Native Web primitives, no router (view state in `App.jsx`), no form library, no state manager.
- **Build**: Vite manual chunks for xlsx / lucide / react; heavy views are lazily imported (separate chunks in `dist/assets`).

## 4. Backend architecture

- **Bootstrap** (`bootstrap/app.php`): `statefulApi()` (Sanctum SPA cookies), appends `GzipApiResponse` to the API group, forces JSON exceptions for `/api/*`, maps `AuthenticationException` → 401 and `AccessDeniedHttpException` → 403.
- **Controllers are thin** and delegate to services:
  | Controller | Responsibility |
  |---|---|
  | `AuthController` | login (portal-aware), register, me, profile update, email verify, logout, forgot/reset password |
  | `ReceiptController` | index/show/store/update/destroy/bulkDestroy |
  | `EmployeeController` | admin-only employee CRUD |
  | `FileController` | upload (multipart + base64), fetch, delete |
  | `GeminiController` | health, generate, process-receipt |
  | `OcrController` | `/ocr/process` structured extraction |
  | `SystemStatsController` | aggregate totals across tables |
- **Services hold the rules**:
  - `AuthService` — login/password/verification, 5 attempts/min per email+IP, active-account check, admin portal gate, bootstrap-guarded admin registration, token issuance.
  - `ReceiptService` — table→model map, branch scoping (`entity`), 180s versioned cache, dual-write transaction, admin-only delete.
  - `FileStorageService` — `public` disk paths, employee file authorization, path-traversal guards.
  - `GeminiService` / `OcrService` — model fallback chain, strict JSON contract, non-receipt rejection.
- **Validation** lives in FormRequests; `StoreReceiptRequest` whitelists the 12 tables and silently drops unknown fields (`or_number` is one of them).
- **Legacy**: `km100:import-supabase`, `:export-supabase`, `:validate-migration` remain, with hardcoded fallback Supabase URL/key. Supabase is not an active backend; `FRONTEND/src/services/supabase.js` is a throwing stub.

## 5. Database (MySQL 8.4, `km100`, 22 tables)

12 domain tables share an identical schema:

`id` UUID PK · `user_id` UUID nullable FK→users (set null) · `file_name` · `title` · `establishment` · `receipt_date` (string 50) · `description` · `category` / `category_id` / `sub_category` / `sub_category_id` · `entity` · `year` / `month` · `amount` DECIMAL(12,2) · `currency` (PHP) · `quantity` DECIMAL(10,2) · `unit` · `status` · `file_format` · `file_size` · `file_path` LONGTEXT (base64 or storage path) · `notes` · `tags` JSON · `preview_data` JSON · `scanned_at` · timestamps.

Indexes per table: `(entity, year)`, `receipt_date`, `category_id`, `status`, `created_at`.

| Table | Role |
|---|---|
| `inventory_items` | master list + mirror of every dedicated write |
| `petc_sales_receipts` | PETC emission-test sales |
| `petc_insurance_receipts` | CTPL insurance |
| `petc_expense_receipts` | PETC expenses |
| `red_goose_expense_receipts` | Red Goose expenses |
| `knoah_mari_expense_receipts` | Knoah Mari expenses |
| `consumables_receipts` | office/store consumables (all branches) |
| `voucher_receipts` | payment vouchers / liquidation |
| `petc_income_receipts` | PETC daily income |
| `red_goose_income_receipts` | Red Goose daily income |
| `knoah_mari_income_receipts` | Knoah Mari daily income |
| `income_receipts` | legacy generic income (API-allowed, no UI writer) |

Infrastructure tables: `users`, `personal_access_tokens`, `password_reset_tokens`, `sessions`, `cache`, `cache_locks`, `jobs`, `job_batches`, `failed_jobs`, `migrations`.

Notable: no soft deletes, no unique business key (OR/invoice number), no monetary audit trail, and `file_path` can hold full base64 images.

## 6. Authentication

1. `AuthPortalView` posts `{ email, password, portal_type }` to `/auth/login`.
2. `AuthService` rate-limits (5/min keyed by email+IP), checks `is_active`, and requires `role=admin` for the admin portal.
3. On success: Sanctum personal access token (expiry **1440 min**) + user resource. Client stores token/user in localStorage.
4. Authenticated calls send `Authorization: Bearer …`; Sanctum stateful cookie also initialized via `/sanctum/csrf-cookie`.
5. Any 401 clears the client session (global handler in `App.jsx`).
6. Admin registration is bootstrap-guarded: once an admin exists, creating one requires an existing admin (or admin credentials on the register endpoint).
7. Password reset: token stored in `password_reset_tokens`, mail driver `log` → **no email is delivered**.
8. Email verification: `/auth/email/verify` endpoint exists; no mail delivery.

Branch isolation is enforced server-side in `ReceiptService` using `entity` for employees; it is not just a UI filter.

## 7. API surface (36 routes)

| Area | Endpoints | Notes |
|---|---|---|
| Health | `GET /api/health`, `GET /api/v1/health` | checks PDO; 503 when DB down; 60/min |
| Auth public | `POST /api/v1/auth/login`, `/register`, `/forgot-password`, `/reset-password` | 30/min route + 5/min service limit |
| Auth private | `GET /auth/me`, `PUT /auth/profile`, `POST /auth/email/verify`, `POST /auth/logout` | `auth:sanctum` |
| Receipts | `GET|POST /receipts`, `GET|PUT|DELETE /receipts/{id}`, `POST /receipts/bulk-delete` | `?table=` selects the store |
| Stats | `GET /stats/summary` | 120s cache |
| AI/OCR | `GET /gemini/health`, `POST /gemini/generate`, `POST /gemini/process-receipt`, `POST /ocr/process` | OCR 15/min |
| Files | `GET /files`, `POST /files/upload`, `POST /storage/upload`, `GET|DELETE /files/{path}` | path wildcard; employee scoped |
| Employees | `apiResource /employees` | admin only |

## 8. Features

Employee portal and admin portal; branch-scoped inventory; table and card views; sidebar directory (branch → category → year → month); search/filter; add document by upload or camera; OCR-assisted receipt capture with human review; receipt viewer; rename; single/bulk delete (admin); employee account management (admin); consumables ledger table; daily sales calendar per branch; auto-computed income (sales − expenses) with a daily/weekly/monthly/yearly period dropdown, signed trend chart and per-period breakdown (weekly rows show the Monday–Sunday range); Store Summary dashboard (All Inventory Files) using the same derivation, so its Income card, header Income pill and Money In/Out chart agree with the Income view; Excel export; aggregate stats; offline-friendly cached startup.

## 9. Dependencies

- **Frontend**: react 19, react-dom 19, react-native-web 0.19, lucide-react 1.16, tesseract.js 7, xlsx-js-style 1.2. Dev: vite 6, @vitejs/plugin-react.
- **Backend**: laravel/framework ^11.31 (installed 11.57.1), laravel/sanctum ^4, laravel/tinker ^2.9; PHP 8.3.37; MySQL 8.4.3.
- No test runner, linter, or type checker on the frontend; PHP uses PHPUnit + Pint.

## 10. Environment configuration

- Backend `.env`: `APP_ENV=local`, debug on, `Asia/Manila`, MySQL `km100`, `CACHE_STORE=file`, `SESSION_DRIVER=database`, `QUEUE_CONNECTION=database`, `FILESYSTEM_DISK=public`, `GEMINI_API_KEY`, mail `log`. `SANCTUM_TOKEN_EXPIRATION` is unset → 1440 min default.
- `BACKEND/.env.example` still says `DB_DATABASE=macrosync`.
- Frontend `.env.production` → `https://api.km100.ph/api/v1` (stale); the **deployed** site uses the Vercel env var `VITE_API_URL` = `https://steam-cannot-unluckily.ngrok-free.dev/api/v1`.
- Vercel project `km100`: root directory `FRONTEND`, **no Git integration** (manual CLI deploys), production URL `https://km100-six.vercel.app`. Deploy with `vercel deploy --prod` from the repo root.
- The live bundle was a stale 9-day-old **Supabase** build (`vgiqeackhpxhmyozlcux.supabase.co`) until 2026-12-02, when it was replaced with the current Laravel build. Supabase data still exists externally but is no longer read.
- `ngrok` on PATH is 3.3.1 and rejects the v3 config; use `%LOCALAPPDATA%\Programs\ngrok\ngrok.exe` (3.39.13). `start-all.bat` prefers it, waits for the local health endpoint, and opens the published app; `enable-autostart.bat` registers it at login. The site is unavailable whenever the tunnel/PC is down, but the offline banner's `/health` poll lets the open tab reconnect within ~10s.
- CORS: localhost 3000/5173 + `*.vercel.app`; Sanctum stateful domains include localhost variants and `FRONTEND_URL`.
- Config, routes, events, and views are **cached** in `bootstrap/cache/`. Any `.env`, `config/`, or `routes/` change requires `php artisan optimize:clear`.

## 11. Testing

- 13 test files / **60 tests / 202 assertions**, last run green (49.9s).
- Coverage: auth, branch authorization, schema, file storage, Gemini, health, OCR, receipt CRUD, security hardening, system regression.
- `RefreshDatabase` is used everywhere.
- **Critical hazard:** `phpunit.xml` sets `DB_DATABASE=km100_test`, but because the Laravel config is cached, `env()` is already resolved to `km100`. Running `php artisan test` in this state targets the **development database**, and `RefreshDatabase` migrates it fresh.
- No frontend tests, no CI workflow, no lint/typecheck step.

## 12. Weaknesses / risks (ranked)

1. **`artisan test` can wipe `km100`** when config is cached (confirmed: `bootstrap/cache/config.php` holds `'database' => 'km100'`, and the DB is now schema-only). Fix: always `optimize:clear` before testing, or add `.env.testing` + a guard, and make the test suite refuse to run against `km100`.
2. **Secrets in source**: committed `phpunit.xml` DB password, seeded default passwords, hardcoded Supabase URL/key in three commands, live Gemini key in local `.env`, Vercel OIDC token in `FRONTEND/.env.vercel`.
3. **STC receipts are broken**: nav + `receiptTypes` reference `stc_expense_receipts`; no migration, model, or whitelist entry. STC employee accounts are now supported (`branch`/`department` = `STC`), but STC expense saves still fail.
4. **`or_number` is dropped** by both receipt FormRequests, so scanned OR/SI numbers are not queryable.
5. **Monolithic frontend**: `App.jsx` (116 KB) and `AddDocumentModal` (111 KB) concentrate risk; no router, no state library, re-render-heavy.
6. **Base64 images stored in the DB** (`file_path` LONGTEXT) alongside the `public` disk path — DB bloat, slow backups, memory pressure.
7. **Dual-write drift**: dedicated table + `inventory_items` mirror is transactional on create/update, but single delete is not wrapped in a transaction, and any out-of-band write breaks the mirror.
8. **Caching layers compound**: client `localStorage` cache + 180s server cache + `receipts:version`; stale reads are likely after manual DB edits.
9. **Password reset and email verification cannot deliver mail** (mailer `log`).
10. **Employee deletion is a hard delete**, contradicting the deactivation model implied by `is_active`.
11. **No pagination in the UI**; list endpoint defaults to 500 rows.
12. **Multiple canonical API targets** (localhost, `api.km100.ph`, ngrok, Vercel) and a dead Vite proxy on port 5000 invite CORS/misconfiguration bugs.
13. **No CI, no frontend tests, no lint/typecheck**, so regressions rely on manual builds.
14. **CORS allows every `*.vercel.app` origin**, broader than needed.
15. **`income_receipts` is dead weight** and `consumables-delivery` is referenced but undefined, so some code paths can never be reached.

## 13. Current data state

All 12 domain tables and `users` are **empty** (0 rows). The schema is intact (8 migrations ran). Recovery sources available locally:

- `BACKEND/storage/app/migration/cutover_mysql_macrosync_20261124_083318.sql` (3.0 MB, full dump of database `macrosync`, 9 INSERT statements)
- `.../pre_cutover_mysql_macrosync_20261123_164910.sql` (3.0 MB)
- `.../supabase_export_20261123_160214.json` (1.5 MB)
- Seeders: `DatabaseSeeder` (admin + 3 employees + mock folders) and `DevelopmentReceiptSeeder` (sample receipts)
