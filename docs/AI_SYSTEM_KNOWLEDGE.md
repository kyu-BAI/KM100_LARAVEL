# KM100 / MacroSync — AI System Knowledge

> **Purpose:** persistent technical reference so a future agent can locate the right files, trace a workflow, and make a safe change without re-discovering the system.
>
> **How this was produced:** read-only inspection of the repository on 2026-12-03. Every claim below cites the file(s) it came from. Where a claim is inherited from `SYSTEM_MAP.md`/`AGENTS.md` and could not be independently verified in this session, it is marked **(inherited, unverified)**.
>
> **No application code, schema, environment file, or database was modified. No secrets are reproduced here.**

---

## 1. Project overview

KM100 Skills & Training Center, Inc. runs a multi-branch document/inventory system ("MacroSync") that stores scanned receipts, daily sales/income entries, expenses, consumables and vouchers per branch.

- **Branches:** `PETC`, `Knoah Mari`, `Red Goose`. `STC` is referenced by navigation and receipt constants but is not implemented in the backend (see §17).
- **Roles:** `admin` (all branches, all records, employee management, deletes) and `employee` (server-scoped to their `branch` for receipt reads; deletes are admin-only).
- **Core idea:** every receipt write goes to a **dedicated table** *and* to `inventory_items`, the master/mirror table that the UI reads by default.
- **Shape:** Laravel 11 REST API (`/api/v1`) + React 19 SPA served by Vite.

---

## 2. Technology stack (verified)

### Backend — `BACKEND/`

| Item | Verified value | Source |
|---|---|---|
| Framework | `laravel/framework` **v11.57.1** (constraint `^11.31`) | `BACKEND/composer.lock:1065`, `BACKEND/composer.json` |
| PHP | constraint `^8.2`; local runtime 8.3.37 **(inherited from `AGENTS.md`)** | `BACKEND/composer.json` |
| Auth package | `laravel/sanctum` `^4.0`, `laravel/tinker` `^2.9` | `BACKEND/composer.json` |
| Database | MySQL (`DB_CONNECTION=mysql` in `.env.example`), `utf8mb4` / `utf8mb4_unicode_ci`, `strict => true` | `BACKEND/config/database.php`, `BACKEND/.env.example` |
| Tests | PHPUnit `^11.0.1`, `RefreshDatabase`, MySQL `km100_test` | `BACKEND/composer.json`, `BACKEND/phpunit.xml` |
| Formatter | `laravel/pint` `^1.13` | `BACKEND/composer.json` |

### Frontend — `FRONTEND/`

| Item | Verified value | Source |
|---|---|---|
| React | **19.3.1 installed** (declared `^19.0.0`) | `FRONTEND/node_modules/react/package.json`, `FRONTEND/package.json` |
| Bundler | Vite `^6.2.0` + `@vitejs/plugin-react` `^4.3.4` | `FRONTEND/package.json` |
| UI primitives | `react-native-web` `^0.19.13` (aliased from `react-native`) | `FRONTEND/package.json`, `FRONTEND/vite.config.js` |
| Icons | `lucide-react` `^1.16.0` | `FRONTEND/package.json` |
| OCR fallback | `tesseract.js` `^7.0.0` (lazy-imported) | `FRONTEND/src/services/ocrService.js` |
| Excel | `xlsx-js-style` `^1.2.0` (lazy-imported) | `FRONTEND/src/services/excelService.js` |
| Routing | **none** — view state lives in `App.jsx`, hash used only for portal selection | `FRONTEND/src/App.jsx` |
| Lint/typecheck | **none configured** | `FRONTEND/package.json` |

### AI / external

- Google Gemini via REST `https://generativelanguage.googleapis.com/v1beta`. Models in code: primary **`gemini-3.5-flash-lite`**, fallback **`gemini-3.8-flash`** (`BACKEND/app/Services/GeminiService.php:24-25`). Both are valid model IDs in Google's current catalog; note that `AGENTS.md` still describes an older 2.5 → 2.0 → 1.5 chain and is stale on this point.
- Mail: `MAIL_MAILER=log` in `BACKEND/.env.example` → no mail is actually delivered.
- No Supabase runtime: `FRONTEND/src/services/supabase.js` is a throwing `Proxy` stub.

---

## 3. Directory structure (application-owned files only)

```
KM100/
├─ AGENTS.md                     agent rules + project gotchas
├─ README.md                     short overview + startup
├─ SYSTEM_MAP.md                 prior full system map (2026-12-02)
├─ docs/
│  ├─ AI_SYSTEM_KNOWLEDGE.md     ← this file
│  ├─ AI_DEVELOPMENT_GUIDE.md    ← workflow rules for agents
│  └─ ORCHESTRATION_TEST.md      documentation-only smoke test
├─ .agents/
│  ├─ agents/km100-reviewer.md   read-only QA subagent definition
│  └─ rules/agent-orchestration.md  Antigravity → OpenCode → reviewer pipeline
├─ scripts/run-opencode.ps1      OpenCode invocation wrapper
├─ storage/agent-tasks/          hand-off prompts (currently empty)
├─ start-all.bat / start-backend.bat / start-frontend.bat
├─ transfer-supabase-to-mysql.bat   legacy migration helper
│
├─ BACKEND/                      Laravel 11 API
│  ├─ bootstrap/app.php          middleware + JSON exception rendering
│  ├─ bootstrap/providers.php    only AppServiceProvider (empty)
│  ├─ routes/api.php             all API routes
│  ├─ routes/web.php             HTML landing page for :8000
│  ├─ routes/console.php         `inspire` only
│  ├─ app/Http/Controllers/Api/HealthCheckController.php
│  ├─ app/Http/Controllers/Api/V1/  Auth, Employee, File, Gemini, Ocr, Receipt, SystemStats
│  ├─ app/Http/Middleware/GzipApiResponse.php
│  ├─ app/Http/Requests/V1/     Login, Store/Update Receipt, BulkDelete, Store/Update Employee
│  ├─ app/Http/Resources/V1/    ReceiptResource, UserResource
│  ├─ app/Models/                BaseReceipt + 12 concrete + User
│  ├─ app/Services/              Auth, Employee, FileStorage, Gemini, Ocr, Receipt
│  ├─ app/Console/Commands/      CreateAdmin + 3 legacy Supabase commands
│  ├─ config/                    cors, sanctum, services (gemini), database, filesystems…
│  ├─ database/migrations/       8 domain/infrastructure migrations
│  ├─ database/seeders/          Admin, Employee, MockFolderData, DevelopmentReceipt
│  ├─ database/factories/        UserFactory, InventoryItemFactory
│  ├─ tests/Feature|Unit/        13 files / 60 tests
│  └─ storage/app/migration/     Supabase/MySQL cutover dumps (legacy data recovery)
│
└─ FRONTEND/                     React SPA
   ├─ index.html                 startup diagnostics, fonts, meta
   ├─ vite.config.js             RN→RN-Web alias, manual chunks, dead :5000 proxy
   ├─ vercel.json                SPA rewrite
   └─ src/
      ├─ main.jsx                React root + ErrorBoundary hard reset
      ├─ App.jsx                 3,101 lines — all state, fetching, CRUD, OCR, auth
      ├─ components/
      │  ├─ admin/AdminPortalPage.jsx
      │  ├─ auth/AuthPortalView.jsx
      │  ├─ common/ConfirmActionModal.jsx
      │  ├─ documents/AddDocumentModal.jsx (2,211 lines), DocumentTableView,
      │  │   DocumentCardsView, ConsumablesTableView, DocumentViewerModal,
      │  │   RenameDocumentModal, SalesIncomeCalendarView, SalesCharts
      │  ├─ brand/BrandLogo.jsx
      │  ├─ employee/EmployeeSessionModal.jsx
      │  └─ navigation/TopHeader.jsx, SidebarDirectory.jsx
      ├─ constants/              receiptTypes (15), employeeConfig, calendar,
      │                          branding (palettes), brandLogos (SVG data URIs)
      ├─ services/               api, backendAdapter, cacheService, dataMapper,
      │                          excelService, imageService, ocrService, supabase (stub)
      └─ styles/themeStyles.js   light-theme style factory, takes a brand palette
```

---

## 4. Overall system architecture

```mermaid
flowchart LR
    U[Browser user] --> SPA["React 19 SPA<br/>FRONTEND/src/App.jsx"]
    SPA -->|"localStorage: km100_auth_token,<br/>km100_current_user, petc_cache_v3_*"| LS[(Browser storage)]
    SPA -->|"fetch + Bearer token<br/>ngrok-skip-browser-warning"| API["Laravel 11 /api/v1"]
    SPA -->|"GET /sanctum/csrf-cookie"| API
    API --> MW["auth:sanctum + throttle:120<br/>GzipApiResponse"]
    MW --> C["Controllers (thin)"]
    C --> SV["Services (Auth, Receipt,<br/>Employee, FileStorage, Gemini, Ocr)"]
    SV --> DB[("MySQL<br/>12 domain tables + auth/infra")]
    SV --> FS[("public disk<br/>storage/app/public")]
    SV --> GEM["Gemini generateContent API<br/>(server-side key)"]
    SPA -.->|"fallback only"| TESS["tesseract.js in browser"]
```

Key invariant: **the browser never talks to MySQL or Gemini directly.** Only `FRONTEND/src/services/api.js` performs HTTP; only `backendAdapter.js` is called by UI code.

---

## 5. Backend architecture

### 5.1 Bootstrap and global middleware

`BACKEND/bootstrap/app.php`

- `->withRouting(web, api, commands, health: '/up')`.
- `$middleware->statefulApi()` → Sanctum SPA cookie support on the API group.
- `$middleware->api(append: [GzipApiResponse::class])` → gzip when the client accepts it and the body is ≥ 1 KB (`GzipApiResponse::handle`).
- `shouldRenderJsonWhen` forces JSON for `api/*`.
- Exception renders: 401 `Unauthenticated.`, 404 (api only), 403 (api only), catch-all 500 that hides internals unless `app.debug`.

`BACKEND/bootstrap/providers.php` registers only `AppServiceProvider`, which is empty — no custom bindings, no rate-limiter registration (throttles are inline route middleware).

### 5.2 Route organization (`BACKEND/routes/api.php`)

- `/api` → redirect to `/api/v1`.
- `/api/health` and `/api/v1/health` → `HealthCheckController@check`, `throttle:60,1`.
- `/api/v1` → JSON index describing the API.
- Public auth group (`throttle:30,1`): login, register, forgot-password, reset-password.
- Authenticated group (`auth:sanctum` + `throttle:120,1`): profile, receipts, stats, Gemini/OCR, files, employees.

Exact inventory is in §11.

### 5.3 Controllers

| Controller | Methods | Responsibility | Tables touched |
|---|---|---|---|
| `Api/HealthCheckController` | `check` | `DB::connection()->getPdo()`, returns `status/environment/database/timestamp`, 503 when DB down | none (connection only) |
| `Api/V1/AuthController` | `login`, `me`, `logout`, `register`, `forgotPassword`, `resetPassword`, `updateProfile`, `verifyEmail` | HTTP boundary for `AuthService`; admin self-registration guard lives **here**, not in the service | `users`, `password_reset_tokens`, `personal_access_tokens` |
| `Api/V1/ReceiptController` | `index`, `store`, `show`, `update`, `destroy`, `bulkDestroy` | Table whitelist check (`ALLOWED_TABLES`), filter extraction, resource wrapping | via `ReceiptService` |
| `Api/V1/EmployeeController` | `index`, `store`, `show`, `update`, `destroy` | `authorizeAdmin()` on every method | via `EmployeeService` |
| `Api/V1/FileController` | `index`, `upload`, `show`, `destroy` | multipart + base64 upload, binary download, admin-only list/delete | disk + receipt tables for ownership checks |
| `Api/V1/GeminiController` | `health`, `processReceipt`, `generate` | validates payload, maps service result to 200/422/502/503 | none |
| `Api/V1/OcrController` | `process` | thin alias over `OcrService` → `GeminiService` | none |
| `Api/V1/SystemStatsController` | `summary` | calls `ReceiptService::getSystemStats` | `inventory_items` |

Controllers are thin except `AuthController`, which contains the admin-registration authorization logic (~30 lines) that ideally belongs in `AuthService`.

### 5.4 Services (where the rules live)

**`AuthService`** (`BACKEND/app/Services/AuthService.php`)

| Method | Behaviour |
|---|---|
| `login($credentials, $portalType, $request)` | Lowercases email; limiter key `login|{email}|{ip}`, **5 attempts / 60 s**; wrong credentials or inactive account → `ValidationException`; `portal_type === 'admin'` requires `role === 'admin'` (403); on success clears limiter, `Auth::login($user)`, issues `km100-spa-token` (Sanctum, `expiration` = `SANCTUM_TOKEN_EXPIRATION` or 1440 min). |
| `logout($request)` | Deletes the current personal access token, logs out `web` guard, invalidates session + regenerates CSRF. |
| `register($data, $request)` | Limiter `register|{ip}`, **5 / 60 s**; administrator-only: rejects any role other than `admin` with 403, creates the account with `role = admin` and `branch = All` (invariant enforced here, not just in the controller), `is_active = true`; logs in and issues token. |
| `forgotPassword($email, $request)` | Limiter 20 / 60 s per email+IP; writes `password_reset_tokens` with `Hash::make(Str::random(64))`; always returns a generic message and **`token => null`**; 60-minute validity enforced in `resetPassword`. |
| `resetPassword($data, $request)` | 20 / 60 s per IP; 60-minute expiry; `Hash::check`; updates password and **deletes all of the user's tokens**. |
| `updateProfile($user, $data)` | Rejects any `branch` change from a non-admin (403). Otherwise optionally verifies `current_password`, then sets `name`, `branch`, `department`, `password`. |
| `verifyEmail($user)` | Sets `email_verified_at = now()` with no token/proof. |

**`ReceiptService`** (`BACKEND/app/Services/ReceiptService.php`) — the heart of the domain.

| Method | Behaviour |
|---|---|
| `resolveModelClass` / `resolveModel` | `match` from 12 table names → model class; unknown table throws `InvalidArgumentException`. |
| `listReceipts($user, $filters)` | Cache key `receipts:v{version}:{scope}:{md5(filters)}`, TTL **180 s**. Scope = `emp_{branch}` or `admin_{id}`. Selects an explicit column list (includes `file_path`). Employee scoping: `where entity = user.branch` unless branch is `all`/empty; otherwise optional `entity` filter. Filters: `year`, `month` (uppercased), `category` (matches `category` **or** `category_id`), `status`, `search` (LIKE over `file_name`, `title`, `establishment`, `description`, `notes`). Pagination when `per_page` given (max 200); otherwise `limit` (default **500**, max 1000), ordered `created_at desc, id asc`. |
| `invalidateReceiptCache` | `Cache::increment('receipts:version')`, fallback `Cache::put(..., time())`. |
| `createReceipt($user, $data)` | Branch guard: employee with non-`All` branch may not supply a different `entity`; `entity` is forced to their branch. Base64/data-URL `file_path` is decoded and stored to the `public` disk. `user_id` forced to the caller. Inside `DB::transaction`: **if `data['id']` exists in the target table it is UPDATED, else created**; then for non-master tables the `inventory_items` mirror is upserted. Cache invalidated. |
| `findReceipt` | `find($id)`; 404 if missing; 403 if an employee's branch differs from `record.entity` (case-insensitive). |
| `updateReceipt` | `findReceipt` (so branch-checked), rejects changing `entity` for employees, stores base64 `file_path`, transactional `update` + mirror update **only if the mirror exists**, invalidates cache, returns `fresh()`. |
| `deleteReceipt` | Employees → 403. Deletes the row, then deletes the mirror (dedicated table) or deletes the id from all 11 dedicated tables (master table). **Not wrapped in a transaction.** |
| `bulkDeleteReceipts` | Employees → 403; transactional delete of ids + mirror/dedicated cleanup; returns count. |
| `getSystemStats($user)` | Cache `stats:v{version}:{scope}` TTL **120 s**; aggregates `inventory_items` by `entity` (`COUNT`, `SUM(amount)`); returns `total_records`, `total_amount`, and a fixed `by_entity` map for `PETC` / `Red Goose` / `Knoah Mari` (other entities still count toward totals). |

**`EmployeeService`** — `listEmployees` (cache `employees:v{version}:list`, 300 s, `role = employee` only), `createEmployee` (always `role = employee`), `findEmployee` (404 when not an employee), `updateEmployee` (hashes password if present), `deleteEmployee` (**hard delete**), `invalidateEmployeeCache`.

**`FileStorageService`** — `uploadFile` (extension allow-list `jpg,jpeg,png,webp,pdf`, UUID filename, `{folder}/{Y}/{m}/`, returns original name, storage path, URL, format, KB size, mime), `storeReceiptImage` (accepts `data:image/(jpg|jpeg|png|webp);base64,...`, rejects > 20 MB, writes to `public` disk, returns URL; any other string is passed through unchanged), `resolveFilePath` (strips `..`, `\`, NUL and a leading `storage/`, 404 if absent, employee branch ownership check by searching `file_path` across all 12 models), `deleteFile` (employees 403), `listFiles` (admin-only at controller level).

**`GeminiService`** — `testConnection` (per-model ping, 401/403 stops, 429 reported as `rate_limited`), `extractReceiptData` (multimodal prompt that first classifies receipt vs non-receipt, `response_mime_type=application/json`, temperature 0, normalizes `line_items`, returns `{success, is_receipt, model_used, data}` or `{success:false, message}`), `generateText` (optional `system_instruction`, 15 s timeout).

**`OcrService`** — one-method delegate to `GeminiService::extractReceiptData`; retained for compatibility.

### 5.5 Models

`BaseReceipt` (abstract, `HasUuids`, string non-incrementing key) defines the shared `$fillable`, casts (`amount`/`quantity` decimal:2, `tags`/`preview_data` array, `scanned_at` datetime) and `user()` belongsTo.

Concrete models are one-liners setting `$table`:
`InventoryItem`, `PetcSalesReceipt`, `PetcInsuranceReceipt`, `PetcExpenseReceipt`, `RedGooseExpenseReceipt`, `KnoahMariExpenseReceipt`, `ConsumablesReceipt`, `VoucherReceipt`, `IncomeReceipt`, `PetcIncomeReceipt`, `RedGooseIncomeReceipt`, `KnoahMariIncomeReceipt`.

`User` adds `HasApiTokens`, UUID key, `$fillable` (`name,email,password,role,branch,department,is_active`), hides password/remember_token, casts `password => hashed`, helpers `isAdmin()`, `isEmployee()`, and `hasMany` relations for inventory/sales/insurance/expense/consumables/voucher (no relation exists for the income tables).

### 5.6 Validation (`app/Http/Requests/V1`)

| Request | Rules that matter |
|---|---|
| `LoginRequest` | `email` required/email, `password` required, `portal_type` in `admin,employee`. |
| `StoreReceiptRequest` | `table` **required** and in the 12-table list; `file_name` required ≤255; `amount` required numeric ≥0 (defaults to 0 in `prepareForValidation`); `year` coerced to string; `quantity` ≥0; `tags`/`preview_data` arrays; `scanned_at` date. **`or_number` is not listed → stripped.** |
| `UpdateReceiptRequest` | `table` required + same list; everything else `sometimes`/`nullable`; no `scanned_at`. |
| `BulkDeleteReceiptRequest` | `authorize()` requires `user()->isAdmin()`; `table` in list; `ids` array min 1. |
| `StoreEmployeeRequest` | admin-only; `branch` in `PETC,Red Goose,Knoah Mari,STC,All`; unique email; password ≥6. |
| `UpdateEmployeeRequest` | admin-only; `sometimes` rules; unique email ignoring current id. |

`AuthController::register`, `updateProfile`, `forgotPassword`, `resetPassword`, `ReceiptController`, `GeminiController` and `OcrController` validate inline with `$request->validate()`.

### 5.7 API responses

- Success envelope: `{ success: true, data?: …, message?: … }`.
- Collections: `data` is an array of `ReceiptResource`; `meta` on list contains `total` and `table`.
- `ReceiptResource` guarantees defaults (`title` falls back to `file_name`, empty strings instead of null, numeric casts) and ISO timestamps.
- `UserResource`: `id, name, email, role, branch, department, is_active, created_at, updated_at` (never password).
- Validation failures: 422 with `errors`. Unauthenticated: 401 `{success:false,message}`. Forbidden: 403. Unknown route/api 404: JSON. Uncaught: 500 with generic message when debug is off.

### 5.8 Caching

| Layer | Key | TTL | Invalidation |
|---|---|---|---|
| Receipt lists | `receipts:v{version}:{scope}:{md5(filters)}` | 180 s | `receipts:version` bump on every create/update/delete/bulk delete |
| Stats | `stats:v{version}:{scope}` | 120 s | same version bump |
| Employees | `employees:v{version}:list` | 300 s | `employees:version` bump |
| Client | `petc_cache_v3_*` (localStorage) | none (explicit) | rewritten on fetch/write, cleared on delete-failure/logout/hard reset |

Store is `CACHE_STORE=file` in `BACKEND/.env.example` (production value inherited, not verified).

### 5.9 Transactions & consistency

- `createReceipt`: transaction covers dedicated row + mirror.
- `updateReceipt`: transaction covers update + mirror update.
- `bulkDeleteReceipts`: transaction.
- `deleteReceipt`: **no transaction**.
- The mirror is linked only by shared `id`; there is **no foreign key** between `inventory_items` and the dedicated tables, so out-of-band writes can desynchronize them.

### 5.10 Jobs, queues, scheduling

- `QUEUE_CONNECTION=database`, `jobs`/`job_batches`/`failed_jobs` tables exist, but **no job classes and no dispatches exist in `app/`**.
- `routes/console.php` defines only `inspire`. No scheduler entries.
- Console commands: `km100:create-admin` (`app/Console/Commands/CreateAdminCommand.php`) plus legacy `ImportSupabaseData`, `ExportSupabaseData`, `ValidateDataMigration` (they contain hardcoded Supabase fallbacks; not part of runtime).

---

## 6. Frontend architecture

### 6.1 Entry point

`FRONTEND/src/main.jsx` mounts `<App />` inside a class `ErrorBoundary` that shows "Clear Cache & Update App" and clears localStorage/sessionStorage/CacheStorage/service workers. `FRONTEND/index.html` adds a pre-mount error handler with the same reset action and a cache-busting reload.

### 6.2 `App.jsx` — the application

`FRONTEND/src/App.jsx` is 3,101 lines and owns essentially all behaviour. Layers below it are presentational.

State groups (all `useState`/`useRef` in `App()`):

1. **Responsive/layout:** `sidebarOpen`, derived `isSmallMobile/isMobile/isTablet/isDesktop/isDrawerMode/useCardsView`.
2. **Data:** `items` (initialised from the user's scoped cache), `loading`, `isSyncing`, `cacheSyncLabel`, `lastSyncedAt`, `backendUnreachable`, fetch concurrency refs (`isFetchingRef`, `pendingRefetchRef`, `lastLocalWriteAtRef`, `localWritesInFlightRef`).
3. **Navigation:** `activeNav {type, year, month, subCategory, label}`, `showAllFiles`, `expandedNodes`, `searchQuery`.
4. **Viewers/modals:** `viewItem`, `confirmDeleteTarget`, `notification`, add-document state (`showAddModal`, `addMode`, camera + OCR + line items), consumables form, rename state.
5. **Auth:** `currentUser`, `authPortal`, `authMode`, credential fields, `authLoading/authError`; `employees` + employee-creation fields.
6. **Derived:** `stats` (client-side totals by category), `filteredItems`, role flags (`isAdmin`, `isEmployee`, `isKnoahEmployee`, `isRedGooseEmployee`, `isPetcEmployee`, `isConsumablesEmployee`, `isSalesIncomeEmployee`).

Notable handlers:

| Handler | What it does |
|---|---|
| `handleAuthSubmit` | Admin register (portal=admin + mode=register) → `backend.register` with optional authorizing admin credentials; otherwise `backend.login(email, password, authPortal)`. Maps API user to UI shape (`fullName`, `isAdmin`, `assignedBranch`), loads scoped cache, calls `fetchData(preCached.length > 0)`. |
| `handleLogout` | `backend.logout()`, clears token/user/items/modals. |
| `fetchData(silent, forceFull)` | Concurrency guard; tables = `forceFull ? ALL_RECEIPT_TABLES : ['inventory_items']`; `Promise.allSettled`; merge by `id` with conflict rules (existing non-`Expenses` category wins, dedicated row augments master, `filePath` prefers whichever exists, larger amount wins); sorts by `createdAt` desc; skips overwriting state if a local write is in flight; on **no** successful query clears items + cache and raises the "backend unreachable" banner. |
| `openAddModal(item?)` | Resets scan state; if editing a consumable opens the consumables form; otherwise preselects a `RECEIPT_TYPE` from `activeNav` + employee branch. |
| `handleSaveStoreConsumable` | Builds a 9-column consumables record (`preview_data` carries itemNo/particulars/supplier/orSiNo/date/quantity/unit/unitCost/amount), optimistic UI, `createReceipt`/`updateReceipt` to `consumables_receipts`, rollback on error. |
| `handleSaveDailySalesIncome` | Calendar entry → `petc_sales_receipts` (PETC sales) / `inventory_items` (other sales) / `petc_income_receipts` / `red_goose_income_receipts` / `knoah_mari_income_receipts`; optimistic, then `fetchData(true)`. |
| `handleProcessReceiptPhoto` | Compress → `runOcrOnImage` → populate review fields → 45 s safety timer → review screen; rejects when `isReceipt === false`. |
| `saveVerifiedReceiptToDatabase` | Validates at least establishment/amount/OR present; builds notes/preview; for Consumables expands OCR line items into **one row per item**; otherwise one row in `selectedReceiptType.tableName`; optimistic insert then `backend.saveReceipt` with rollback; caches the local photo under the server path. |
| `executeDeleteItem` | Admin-only upstream; deletes `sourceTable` then `inventory_items`; updates cache. |
| `handleRenameItem` | Updates `inventory_items` then (best-effort) the dedicated table. |
| `handleSaveUprightPhoto` | Writes a rotated base64 `file_path` to master then dedicated table. |
| `exportFolderToExcel` | Lazy-imports `excelService`, exports `getItemsForFolder(nav)`. |

Background refresh: 60 s focus throttle, 5-minute interval, plus **20 s polling while a Sales/Income calendar view is open** — all skipped when the tab is hidden.

### 6.3 Components (presentational, props-only)

| Component | Role / notable props |
|---|---|
| `navigation/TopHeader.jsx` | Brand, search (>960 px), sync button, add/scan button, admin-portal switch, employee profile menu. |
| `navigation/SidebarDirectory.jsx` | Branch → category → year → month tree; "All Inventory Files" toggle; per-folder Excel export; branch scope banner; visibility gated by role flags. Contains the `STC` node (`est-stc`, `stc-2026`, `vouchers-stc`). |
| `documents/DocumentTableView.jsx` | `React.memo`; groups rows by category section; admin row actions (view/rename/delete). |
| `documents/DocumentCardsView.jsx` | Card grid for `< 860 px`. |
| `documents/ConsumablesTableView.jsx` | 9-column consumables register with computed status/stock. |
| `documents/SalesIncomeCalendarView.jsx` + `SalesCharts.jsx` | Day cells, per-entity daily entry modal, totals/charts; `onSaveDailyEntry`. |
| `documents/DocumentViewerModal.jsx` | Full image/PDF viewer, zoom, rotate, download, rename. |
| `documents/AddDocumentModal.jsx` | 2,211 lines; options / insert / scan / store-consumable flows, camera, long-receipt stitching, OCR review, line-item editing. |
| `documents/RenameDocumentModal.jsx`, `common/ConfirmActionModal.jsx` | Small dialogs. |
| `auth/AuthPortalView.jsx` | Admin vs employee portal, login + admin registration. |
| `admin/AdminPortalPage.jsx` | Employee list + creation form + delete. |
| `employee/EmployeeSessionModal.jsx` | Employee profile + logout. |

### 6.4 Frontend services

| File | Responsibility |
|---|---|
| `api.js` | `API_BASE_URL` from `VITE_API_URL` (falls back to `http://localhost:8000/api/v1`); derives `SANCTUM_URL`; token/user storage (`km100_auth_token`, `km100_current_user`); `initCsrf()`; one `request()` wrapper adding Accept/Content-Type/Bearer/`X-XSRF-TOKEN`/`ngrok-skip-browser-warning`, `credentials: 'include'`; on 401 (except auth endpoints) clears session and dispatches `km100:unauthorized`; helpers `get/post/put/delete/uploadFile/processOcr/generateAiContent/checkGeminiHealth`. |
| `backendAdapter.js` | The only module UI code should call: `fetchTable`, `fetchReceiptDetails`, `saveReceipt`, `createReceipt`, `updateReceipt` (supports both arg orders), `deleteReceipt`, `bulkDeleteReceipts`, `register`, `login`, `logout`, `getCurrentUser`, employee CRUD, `uploadFile`. Purges legacy keys (`petc_employee_accounts`, `petc_gemini_api_key`, `petc_admin_token`) at import. |
| `dataMapper.js` | `mapFromDb(row, tableName)` → camelCase UI object; repairs category/categoryId/entity from table name/filename heuristics, derives supplier/orSiNo/unitCost/itemNo from `preview_data`. `mapToDb(item)` → snake_case payload and folds supplier/orSiNo/unitCost/itemNo back into `preview_data`. |
| `cacheService.js` | `petc_cache_v3` keys: `_admin_{id}` or `_branch_{normalizedBranch}`, plus `_time`. `loadUserCachedItems`, `saveUserCachedItems` (3-tier quota fallback: full → strip large base64 → metadata only), `getCacheSyncTime`, `clearUserCache`, `clearAllCaches`. |
| `ocrService.js` | `runOcrOnImage`: backend `/ocr/process` first; offline → Tesseract; on failure → Tesseract; returns `{isReceipt, establishment, receiptDate, description, amount, orNumber, lineItems, rawOcrText}`. |
| `imageService.js` | LRU blob cache (`MAX_CACHED_IMAGES=150`), authenticated fetch of `/files/{storagePath}`, URL normalization, prefetch, rotate / auto-orient helpers. |
| `excelService.js` | Builds a branded `.xlsx` (3 report layouts: consumables, daily sales/income, audit) with merges, widths and KM100 styling. |
| `supabase.js` | Throwing `Proxy` stub; re-exports the mappers. |

### 6.5 Styling

`FRONTEND/src/styles/themeStyles.js` exports `createStyles(isLight, palette)`. Everything is a React Native Web `StyleSheet`; light theme only, and every branded accent resolves through the `palette` token set (`primary`, `primaryDark`, `primaryLight`, `soft`, `softBorder`, `rgb`).

The palette comes from `constants/branding.js`: `getBrandForUser(currentUser)` maps the account's branch to PETC (navy), Knoah Mari (teal), Red Goose (red) or STC (charcoal); admins and the pre-login screen use the corporate `km100` orange. `App.jsx` builds `styles = createStyles(true, brand.palette)` and passes `brand` (for the logo) or `palette` (for inline accents) down to components. Logos are vector redraws stored as SVG data URIs in `constants/brandLogos.js` and rendered by `components/brand/BrandLogo.jsx`. `App.jsx` still forces `light-theme` classes on `<html>`/`<body>` and persists `petc_theme=light`.

### 6.6 Role handling in the UI

- `isAdmin = currentUser.role === 'admin' || currentUser.isAdmin === true`; `isEmployee = !isAdmin && !!currentUser`.
- Sidebar/visibility flags are derived from `department`/`assignedBranch` substrings (`knoah`, `red`, `petc`, `consumable`, `sales`, `income`).
- `filteredItems` repeats a branch restriction client-side (entity/subCategory/title substring), then applies category/year/month/subCategory/search filters.
- Admins can open the admin portal (`currentPage === 'admin'`) and delete; employees cannot (UI guard + server 403).
- The UI is not a security boundary — the server enforces branch scoping in `ReceiptService`.

---

## 7. Database architecture

Engine: MySQL, `utf8mb4_unicode_ci`, strict mode. Column types come from `BACKEND/database/migrations/*`.

### 7.1 `users`

| Column | Type | Notes |
|---|---|---|
| `id` | uuid PK | `HasUuids` |
| `name` | string | |
| `email` | string unique | |
| `email_verified_at` | timestamp nullable | set only by `verifyEmail` |
| `password` | string | `hashed` cast |
| `role` | enum(`admin`,`employee`) default `employee` | |
| `branch` | string(100) nullable | `PETC` / `Red Goose` / `Knoah Mari` / `All` |
| `department` | string(100) nullable | also used as a branch hint by the UI |
| `is_active` | boolean default true | checked at login only |
| `remember_token`, timestamps | | |

Indexes: unique `email`, `idx_users_role_branch`, plus `idx_users_role_name` (performance migration).

### 7.2 Receipt tables (12, identical schema)

`inventory_items`, `petc_sales_receipts`, `petc_insurance_receipts`, `petc_expense_receipts`, `red_goose_expense_receipts`, `knoah_mari_expense_receipts`, `consumables_receipts`, `voucher_receipts`, `income_receipts`, `petc_income_receipts`, `red_goose_income_receipts`, `knoah_mari_income_receipts`.

| Column | Type / default |
|---|---|
| `id` | uuid PK |
| `user_id` | uuid nullable, indexed, FK → `users.id` **ON DELETE SET NULL** |
| `file_name` | string(255), required |
| `title`, `establishment` | string(255) nullable |
| `receipt_date` | string(50) nullable (not a DATE) |
| `description` | text nullable |
| `category`, `category_id`, `sub_category`, `sub_category_id` | string(100) nullable |
| `entity` | string(100) nullable |
| `year` | string(10) nullable |
| `month` | string(20) nullable, uppercase 3-letter in practice |
| `amount` | decimal(12,2) default 0.00 |
| `currency` | string(10) default `PHP` |
| `quantity` | decimal(10,2) default 1.00 |
| `unit` | string(50) default `receipt` (income tables: `day`) |
| `status` | string(50) default `Active` |
| `file_format` | string(20) default `JPG` (income tables: `DAILY`) |
| `file_size` | string(50) default `0 KB` |
| `file_path` | **LONGTEXT** nullable — storage URL or base64 data URL |
| `notes` | text nullable |
| `tags`, `preview_data` | json nullable |
| `scanned_at` | timestamp nullable |
| `created_at`, `updated_at` | timestamps |

Indexes per table: `(entity, year)`, `receipt_date`, `category_id`, `status`, `created_at`; plus `(entity, created_at)` on `inventory_items`.

### 7.3 Infrastructure tables

`password_reset_tokens` (email PK, token, created_at), `sessions` (id PK, user_id uuid nullable, ip, user_agent, payload, last_activity), `cache`, `cache_locks`, `jobs`, `job_batches`, `failed_jobs`, `personal_access_tokens`, `migrations`.

### 7.4 Entity relationships

```mermaid
erDiagram
    users ||--o{ inventory_items : "user_id (SET NULL)"
    users ||--o{ petc_sales_receipts : "user_id"
    users ||--o{ petc_insurance_receipts : "user_id"
    users ||--o{ petc_expense_receipts : "user_id"
    users ||--o{ red_goose_expense_receipts : "user_id"
    users ||--o{ knoah_mari_expense_receipts : "user_id"
    users ||--o{ consumables_receipts : "user_id"
    users ||--o{ voucher_receipts : "user_id"
    users ||--o{ petc_income_receipts : "user_id"
    users ||--o{ red_goose_income_receipts : "user_id"
    users ||--o{ knoah_mari_income_receipts : "user_id"
    users ||--o{ income_receipts : "user_id"
    inventory_items ||..o{ petc_sales_receipts : "same id (application-level mirror, no FK)"
    users {
        uuid id PK
        string email UK
        enum role
        string branch
        bool is_active
    }
    inventory_items {
        uuid id PK
        uuid user_id FK
        string entity
        string year
        decimal amount
        longtext file_path
    }
    petc_sales_receipts {
        uuid id PK
        uuid user_id FK
        string entity
        decimal amount
    }
```

The dotted relationship is conceptual: the mirror row uses the **same UUID** as the dedicated row but there is no database constraint.

### 7.5 Seeds & factories

- `DatabaseSeeder` → `AdminUserSeeder`, `EmployeeUserSeeder`, `MockFolderDataSeeder`.
- `MockFolderDataSeeder`: ~18 records across sales/income/expenses/consumables/vouchers/insurance; writes dedicated rows where a model exists **and always** an `inventory_items` row; falls back to `MOCK-XXXXXXXXXXXX` ids; invalidates receipt cache.
- `DevelopmentReceiptSeeder`: 5 sample rows (run manually).
- `UserFactory` (`admin()`, `employee($branch)`, `unverified()`), `InventoryItemFactory`.
- Default credentials are hardcoded in the seeders and must be rotated for any real deployment (values intentionally not reproduced).

---

## 8. Authentication & authorization

### 8.1 Login flow

```mermaid
sequenceDiagram
    participant U as User
    participant V as AuthPortalView
    participant A as App.jsx
    participant API as Laravel /api/v1
    participant S as AuthService
    participant DB as MySQL
    U->>V: email + password (+ portal)
    V->>A: handleAuthSubmit()
    A->>API: GET /sanctum/csrf-cookie
    A->>API: POST /auth/login {email,password,portal_type}
    API->>S: login()
    S->>DB: users where email
    alt bad credentials
        S-->>API: ValidationException (422)
    else portal=admin and role != admin
        S-->>API: ValidationException status 403
    else inactive
        S-->>API: ValidationException
    else ok
        S->>DB: create personal_access_token
        S-->>API: user + plain token
        API-->>A: {success, data:{user,token}}
        A->>A: localStorage token + user, fetchData()
    end
```

### 8.2 Rules actually enforced

| Rule | Where | Verified |
|---|---|---|
| Receipt list scoped by `entity = user.branch` for employees | `ReceiptService::listReceipts` | yes |
| Employee cannot read/update a record outside branch | `ReceiptService::findReceipt` | yes |
| Employee cannot create for another branch | `ReceiptService::createReceipt` | yes (when `entity` is supplied) |
| Employee cannot delete or bulk delete | `ReceiptService::deleteReceipt` / `bulkDeleteReceipts`, `BulkDeleteReceiptRequest::authorize` | yes |
| Employee cannot manage employees | `EmployeeController::authorizeAdmin`, both Employee FormRequests | yes |
| Employee cannot list/delete files | `FileController::index`, `FileStorageService::deleteFile` | yes |
| Employee cannot open admin portal | `AuthService::login` (`portal_type=admin`) | yes |
| Admin self-registration requires an existing admin **or** admin credentials | `AuthController::register` | yes |
| Password reset token is never exposed | `AuthService::forgotPassword` returns `token => null` | yes |
| Employee cannot change their own `branch` | `AuthController::updateProfile` (403) + `AuthService::updateProfile` (defense in depth) | yes (fixed 2026-12-03) |
| Public caller cannot create an `employee` account | `AuthController::register` (`role` must be `admin`) + `AuthService::register` invariant | yes (fixed 2026-12-03) |

Branch scoping uses `entity`. Because `'All'` (and any case variant, after `strtolower`) is treated as unrestricted in `listReceipts`/`getSystemStats`, and `findReceipt` skips the check when branch is `all`/empty, the `branch` value is itself a privilege.

---

## 9. API inventory

Base: `/api/v1` unless stated. All authenticated routes also carry `throttle:120,1`.

| # | Method | Path | Auth | Handler | Key inputs / notes | Frontend consumer |
|---|---|---|---|---|---|---|
| 1 | GET | `/api` | – | closure | 302 → `/api/v1` | – |
| 2 | GET | `/api/health` | – | `HealthCheckController@check` | throttle 60 | ops/health |
| 3 | GET | `/api/v1` | – | closure | API index JSON | – |
| 4 | GET | `/api/v1/health` | – | `HealthCheckController@check` | `{status,app,environment,database,timestamp}` | – |
| 5 | POST | `/auth/login` | – | `AuthController@login` | `email,password,portal_type?`; 30/min route + 5/min per email+IP | `backend.login` |
| 6 | POST | `/auth/register` | – | `AuthController@register` | Admin accounts only: `role` must be `admin`, `branch` must be `All`; `name?,email,password,department?,auth_admin_email?,auth_admin_password?` | `backend.register` |
| 7 | POST | `/auth/forgot-password` | – | `AuthController@forgotPassword` | `email`; always generic response | none (no UI) |
| 8 | POST | `/auth/reset-password` | – | `AuthController@resetPassword` | `email,token,password,password_confirmation` | none (no UI) |
| 9 | GET | `/auth/me` | ✔ | `AuthController@me` | `UserResource` | `backend.getCurrentUser` |
| 10 | PUT | `/auth/profile` | ✔ | `AuthController@updateProfile` | `name?,branch?,department?,current_password?,password?,password_confirmation?`; `branch` changes are admin-only | **no UI caller** |
| 11 | POST | `/auth/email/verify` | ✔ | `AuthController@verifyEmail` | marks verified, no token | none |
| 12 | POST | `/auth/logout` | ✔ | `AuthController@logout` | revokes current token | `backend.logout` |
| 13 | GET | `/receipts` | ✔ | `ReceiptController@index` | `table` (default `inventory_items`), `entity,year,month,category,status,search,limit,page,per_page` | `backend.fetchTable` |
| 14 | POST | `/receipts` | ✔ | `ReceiptController@store` | `StoreReceiptRequest`; returns 201 | `backend.saveReceipt` |
| 15 | GET | `/receipts/{id}` | ✔ | `ReceiptController@show` | `?table=`; 404/403 | `backend.fetchReceiptDetails` |
| 16 | PUT | `/receipts/{id}` | ✔ | `ReceiptController@update` | body must include `table` | `backend.updateReceipt` |
| 17 | DELETE | `/receipts/{id}` | ✔ | `ReceiptController@destroy` | `?table=`; admin only | `backend.deleteReceipt` |
| 18 | POST | `/receipts/bulk-delete` | ✔ | `ReceiptController@bulkDestroy` | `{table, ids[]}`; admin only | `backend.bulkDeleteReceipts` (unused by UI) |
| 19 | GET | `/stats/summary` | ✔ | `SystemStatsController@summary` | cached 120 s | none |
| 20 | GET | `/gemini/health` | ✔ | `GeminiController@health` | 200/503; throttle 60 | `checkGeminiHealth` |
| 21 | POST | `/gemini/generate` | ✔ | `GeminiController@generate` | `prompt,system_instruction?,model?`; 30/min | `generateAiContent` (unused by UI) |
| 22 | POST | `/gemini/process-receipt` | ✔ | `GeminiController@processReceipt` | `image` ≤15 MB string; 15/min | none (uses `/ocr/process`) |
| 23 | POST | `/ocr/process` | ✔ | `OcrController@process` | `image,receipt_type?`; 15/min | `runOcrOnImage` |
| 24 | GET | `/files` | ✔ | `FileController@index` | admin only; `?folder=` | none |
| 25 | POST | `/files/upload` | ✔ | `FileController@upload` | multipart `file` (≤20 MB) or `image_base64`/string `file`, `folder?` | `backend.uploadFile` |
| 26 | POST | `/storage/upload` | ✔ | `FileController@upload` | alias of #25 | none |
| 27 | GET | `/files/{path}` | ✔ | `FileController@show` | `{path}` wildcard; branch-checked; binary | `imageService` |
| 28 | DELETE | `/files/{path}` | ✔ | `FileController@destroy` | admin only | none |
| 29 | GET | `/employees` | ✔ | `EmployeeController@index` | admin only; cached 300 s | `backend.getEmployees` |
| 30 | POST | `/employees` | ✔ | `EmployeeController@store` | admin only | `backend.createEmployee` |
| 31 | GET | `/employees/{id}` | ✔ | `EmployeeController@show` | admin only | none |
| 32 | PUT | `/employees/{id}` | ✔ | `EmployeeController@update` | admin only | `backend.updateEmployee` (no UI caller) |
| 33 | DELETE | `/employees/{id}` | ✔ | `EmployeeController@destroy` | admin only, hard delete | `backend.deleteEmployee` |

Framework-provided and not in `routes/api.php`: `GET /up`, `GET /sanctum/csrf-cookie`, storage/cache routes. (`SYSTEM_MAP.md` counts 36; the enumeration above is exhaustive for the application route file.)

### 9.1 Contract mismatches / dead surface (verified)

| Issue | Evidence |
|---|---|
| Frontend sends `or_number`; both receipt FormRequests omit it → silently dropped | `App.jsx` save payloads / `StoreReceiptRequest`, `UpdateReceiptRequest` |
| `GET /receipts` `meta.total` is the number of returned rows, not the total matching rows | `ReceiptController@index` (`$receipts->count()`) |
| `POST /receipts` accepts `id` and updates an existing row (upsert semantics) on a create endpoint | `ReceiptService::createReceipt` |
| ~~`POST /auth/register` can create employees with arbitrary branch~~ | **Fixed 2026-12-03** — endpoint now accepts `admin` only; employees are created via `POST /employees` |
| ~~`PUT /auth/profile` lets any user change their own `branch`~~ | **Fixed 2026-12-03** — `branch` is validated and admin-only; service also guards |
| Backend OCR returns HTTP 200 when `is_receipt=false`; frontend treats the null `data` as failure and falls back to Tesseract | `OcrController@process`, `GeminiService::extractReceiptData`, `ocrService.js` |
| `/stats/summary` implemented but never called by the frontend; stats are computed client-side in `App.jsx` | `App.jsx` stats memo |
| `bulk-delete`, `/gemini/generate`, `/gemini/process-receipt`, `/files` index, `/employees/{id}` GET/PUT have no UI caller | adapter/App grep |
| `forceFull` path (query all 12 tables) exists in `fetchData` but is never called with `true` | all `fetchData(...)` call sites |
| `stc_expense_receipts` is selectable in the UI but absent from migrations, models, whitelists and the service map | `receiptTypes.js`, `SidebarDirectory.jsx` vs `ReceiptService::resolveModelClass` |
| `consumables-delivery` is referenced in `App.jsx` but is not a defined receipt type | `App.jsx:1887,1969` |

---

## 10. Major business modules

1. **Inventory browser** — sidebar tree, table/cards/consumables views, search, Excel export, cached startup.
2. **Receipt capture (OCR)** — camera or file → compress → Gemini → human review → save to dedicated table + mirror.
3. **Document insert** — upload a PDF/image to disk, create an `inventory_items` row.
4. **Daily sales / income calendar** — one row per branch/day, editable, per-branch charts.
5. **Consumables register** — 9-column ledger, one row per item, supports scanned line-item expansion.
6. **Admin employee management** — create/list/delete employee accounts (admin portal); register additional admins.
7. **File storage** — public-disk upload/download with branch-aware download authorization.
8. **Statistics** — client-side category totals (sales/income/expenses/consumables counts).

There is **no** product catalog, stock-quantity ledger, purchase order, invoice generation, audit log, or notification system in the code.

---

## 11. End-to-end workflows

### 11.1 Application load / data refresh

```mermaid
flowchart TD
    A[main.jsx mounts App] --> B{token + stored user?}
    B -- no --> L[AuthPortalView]
    B -- yes --> C[loadUserCachedItems user]
    C --> D[cache hit? render instantly]
    D --> E[fetchData: GET /receipts?table=inventory_items]
    E --> F{any response ok?}
    F -- yes --> G[mapFromDb, merge by id, sort, setItems, save cache, prefetch images]
    F -- no --> H[clear items + cache, show backend-unreachable banner]
    G --> I[60s focus refresh + 5min timer + 20s sales/income poll]
```

### 11.2 Receipt write (dual-table)

```mermaid
sequenceDiagram
    participant A as App.jsx
    participant B as backendAdapter
    participant R as ReceiptController
    participant S as ReceiptService
    participant FS as FileStorageService
    participant DB as MySQL
    A->>A: optimistic setItems + saveCachedItems
    A->>B: saveReceipt(table, payload incl. base64 file_path)
    B->>R: POST /receipts
    R->>R: StoreReceiptRequest (table whitelist, or_number dropped)
    R->>S: createReceipt(user, validated)
    S->>S: branch guard, force user_id/entity
    S->>FS: storeReceiptImage(base64) → storage URL
    S->>DB: BEGIN; create/update dedicated row; upsert inventory_items; COMMIT
    S->>S: receipts:version++
    S-->>A: 201 {data: ReceiptResource}
    A->>A: replace optimistic filePath with server URL
    Note over A: on error → rollback optimistic row + error toast
```

### 11.3 OCR scan

```mermaid
flowchart LR
    CAM[Camera capture or file] --> CMP[compress to JPEG ~900px]
    CMP --> OCR[ocrService.runOcrOnImage]
    OCR -->|online| API[POST /api/v1/ocr/process]
    API --> GEM[GeminiService.extractReceiptData]
    GEM -->|is_receipt true| DATA[structured data + line items]
    GEM -->|is_receipt false| REJ[success:true, data:null, rejection_reason]
    OCR -->|offline / error / null data| TESS[tesseract.js fallback]
    DATA --> REVIEW[review screen: establishment/date/desc/amount/OR/line items]
    TESS --> REVIEW
    REVIEW --> SAVE[saveVerifiedReceiptToDatabase]
    SAVE -->|Consumables| MULTI[one consumables row per line item]
    SAVE -->|other| ONE[one row in selected table]
```

### 11.4 Login / session / logout

Covered in §8.1. Logout: `POST /auth/logout` → service deletes the current token, logs out `web`, invalidates session; client clears `km100_auth_token`, `km100_current_user`, items and form state. Any later 401 triggers `km100:unauthorized` → `currentUser = null` and the login screen.

### 11.5 Employee management

`AdminPortalPage` → `handleCreateEmployee` → for role `Admin`: `backend.register` (bootstrap guard applies), else `backend.createEmployee` → `POST /employees` → admin check → `EmployeeService::createEmployee` → `users` insert → employee cache bump. Delete → `DELETE /employees/{id}` → hard delete + cache bump; the UI also prunes its localStorage mirror.

### 11.6 Daily sales / income

Calendar view → `handleSaveDailySalesIncome` builds a `.daily` record (category Sales/Income, `sub_category_id` per branch) → `POST`/`PUT` on `petc_sales_receipts` / `inventory_items` / `*_income_receipts` → matrix mirrored into `inventory_items` → `fetchData(true)` to resync charts.

### 11.7 File upload / view

Insert flow uploads via `POST /files/upload` (extension + 20 MB validation) and stores the returned `file_path` URL in the row. Viewing a storage URL goes through `GET /files/{path}` with a Bearer token so the server can enforce branch ownership; images are cached in memory as blobs.

---

## 12. External integrations

| Integration | Direction | Config | Notes |
|---|---|---|---|
| Google Gemini (`generativelanguage.googleapis.com/v1beta`) | server → Google | `GEMINI_API_KEY`, `config/services.php → gemini.key` | key never leaves the server; 20 s / 15 s timeouts; fallback model list |
| Tesseract.js | browser | none | lazy-loaded, only on OCR failure/offline |
| Sanctum CSRF cookie | browser → API | `SANCTUM_STATEFUL_DOMAINS`, `config/sanctum.php` | `statefulApi()` + `credentials: include` |
| ngrok tunnel | public → local backend | Vercel env `VITE_API_URL`; `start-all.bat` | the deployed site cannot reach data if the tunnel/PC is down |
| Vercel | hosting (frontend) | `FRONTEND/vercel.json`, manual CLI deploy | no Git integration (inherited) |
| Excel output | browser | `xlsx-js-style` | generated entirely client-side |
| Mail | none effective | `MAIL_MAILER=log` | password reset and verification emails are not delivered |
| Supabase | decommissioned | – | stubbed in the frontend; legacy artisan commands only |

---

## 13. Security architecture & findings

> Read-only review. Severity reflects verified impact in this codebase. Nothing here was exploited.

### Confirmed findings

| # | Severity | Finding | Evidence | Impact |
|---|---|---|---|---|
| S1 | **RESOLVED** (was CRITICAL, 2026-12-03) | Public registration could create an `employee` with any `branch`, including `All`; branch `all` is unrestricted in scoping. **Fix:** `POST /auth/register` now validates `role` as `in:admin` and `branch` as `in:All`, and `AuthService::register` enforces the same invariant (403) before writing. Employee provisioning remains admin-only through `POST /employees`. Regression tests: `AuthTest::test_public_registration_cannot_create_employee_account`. | `AuthController::register`, `AuthService::register`, `routes/api.php` | Closed: unauthenticated requests can no longer obtain a branch-scoped or global employee account. |
| S2 | **RESOLVED** (was HIGH, 2026-12-03) | Any authenticated user could change their own `branch` (e.g. to `All`) through `PUT /auth/profile`. **Fix:** `branch` is validated against the four allowed values and rejected with 403 for non-admins in the controller, with the same guard repeated in `AuthService::updateProfile`. Regression tests: `AuthTest::test_employee_cannot_change_own_branch_via_profile`, `test_profile_rejects_unknown_branch_value`. | `AuthController::updateProfile`, `AuthService::updateProfile` | Closed: employees cannot self-escalate data scope via the profile endpoint. |
| S3 | **HIGH** | IDOR / cross-branch overwrite on create: `POST /receipts` with an existing `id` updates that row after only checking the *incoming* `entity`; when `entity` is omitted it is silently replaced with the caller's branch. | `ReceiptService::createReceipt` (`$modelClass::find($data['id'])` → `update`) | An employee can modify another branch's record (and rewrite its `entity`) by knowing/guessing its UUID; mirror is rewritten too. |
| S4 | **HIGH** | Committed database credentials in `BACKEND/phpunit.xml` and hardcoded seeded account passwords in `database/seeders/*`. | `BACKEND/phpunit.xml` `<php><env>` block; `AdminUserSeeder`, `EmployeeUserSeeder` | Anyone with repo access gets DB credentials (test DB) and default admin/employee logins if seeds were ever run. Values intentionally not reproduced. |
| S5 | **HIGH** (operational) | With cached config, `php artisan test` resolves the **development** DB (`km100`) instead of `km100_test`, and `RefreshDatabase` migrates it. | `BACKEND/phpunit.xml` sets `DB_DATABASE`; `AGENTS.md`/`SYSTEM_MAP.md` describe the cached-config hazard | Running tests the normal way can destroy development data. (`bootstrap/cache/config.php` presence not re-checked this session — verify before testing.) |
| S6 | **MEDIUM** | Non-receipt images can be saved: Gemini's `is_receipt=false` response arrives as HTTP 200 with `data:null`; `ocrService` treats that as failure and runs Tesseract, which reports `isReceipt:true`, so the review/save UI accepts it. | `OcrController@process`, `GeminiService::extractReceiptData`, `FRONTEND/src/services/ocrService.js` | Data integrity: junk/non-receipt images can be filed as verified receipts, defeating the "review before save" guard. |
| S7 | **MEDIUM** | Single delete is not transactional while create/update are; a failure between deleting the dedicated row and deleting the mirror leaves drift. | `ReceiptService::deleteReceipt` vs `createReceipt`/`updateReceipt` | Orphaned mirror rows; stale stats; inconsistent UI. |
| S8 | **MEDIUM** | `EmployeeService::deleteEmployee` hard-deletes users, permanently removing authorship and cascading token deletion; `is_active` exists but is never used for deletion. | `EmployeeService::deleteEmployee` | Irreversible account removal, no audit trail, contradicts the deactivation model. |
| S9 | **MEDIUM** | No pagination in the UI; default list limit is 500 rows and each row includes `file_path` (potentially a base64 image). | `ReceiptService::listReceipts`, `backend.fetchTable` | Large payloads, slow first paint, browser cache quota thrash (cacheService has three fallbacks because of this). |
| S10 | **MEDIUM** | CORS allows every `https://*.vercel.app` origin and `supports_credentials => true`. | `BACKEND/config/cors.php` | Any Vercel-hosted page can make credentialed cross-origin calls; combined with S1/S2 the blast radius is larger. |
| S11 | **MEDIUM** | Password reset is functionally impossible: token is generated in `password_reset_tokens`, never returned, and `MAIL_MAILER=log`. `verifyEmail` marks verified without proof. | `AuthService::forgotPassword`/`resetPassword`, `.env.example` | Locked-out users cannot recover; verification is cosmetic. |
| S12 | **MEDIUM** | `or_number` is dropped by validation, so the OR/SI/invoice number is only searchable indirectly inside `notes`/`preview_data`. | `StoreReceiptRequest`, `UpdateReceiptRequest` | Reporting/audit gaps; duplicate detection impossible. |
| S13 | **LOW/MEDIUM** | Table lists are duplicated in five places (controller, two requests, service map, delete cleanup arrays). | `ReceiptController::ALLOWED_TABLES`, FormRequests, `ReceiptService` | Any new table requires five coordinated edits; drift causes runtime 422/500. |
| S14 | **LOW** | Employee branch comparison is inconsistent: `'All'` is compared case-sensitively in `createReceipt` but case-insensitively elsewhere. | `ReceiptService::createReceipt` | A branch stored as `all` bypasses the create guard. |
| S15 | **LOW** | `FileStorageService::resolveFilePath` builds `LIKE "%path%"` patterns from user-supplied paths without escaping `%`/`_`. | `FileStorageService` | Over-broad match possible; ownership check stops at the first matching row (`break`). |
| S16 | **LOW/INFO** | Dev proxy in `FRONTEND/vite.config.js` targets `http://localhost:5000` while the backend serves 8000; the app uses an absolute `VITE_API_URL`, so the proxy is dead. | `FRONTEND/vite.config.js` | Misleading; future relative-URL work would fail confusingly. |
| S17 | **INFO** | Frontend calls `backend.uploadFile` twice when inserting a document. | `App.jsx handleSaveInsertedFile` | Redundant upload/traffic. |
| S18 | **INFO** | `income_receipts` is API-allowed but no UI type writes it; `consumables-delivery` is referenced but undefined; STC is selectable but unsupported. | `receiptTypes.js`, `App.jsx`, `ReceiptService` | Dead paths and a guaranteed failure when an admin picks STC expenses. |

### Verified strengths

- Server-side (not UI-only) branch scoping on read, show, update and create.
- Branch-aware file download authorization (`SecurityHardeningTest`) and path-traversal stripping.
- Admin-only deletion enforced in both the service and `BulkDeleteReceiptRequest`.
- Base64 upload rejects non-image subtypes; 20 MB cap; extension allow-list; UUID filenames.
- Login and register rate limiting; reset token hashed and expiring; tokens revoked after reset.
- Secrets stay server-side (no Gemini key in the bundle); `supabase.js` fails closed.
- Response envelopes are consistent; validation errors 422; 401/403/500 normalized to JSON.
- `ReceiptResource` never leaks user password; `UserResource` omits it entirely.
- No raw SQL string interpolation found; all queries use Eloquent/query builder bindings.

### Not verified (do not report as fact)

- Whether `bootstrap/cache/config.php` currently exists (would confirm S5 live).
- Whether `public/storage` symlink exists (broken images otherwise).
- Current row counts / whether the seeders were run on `km100`.
- Whether the deployed Vercel bundle matches this source.
- Whether live `SANCTUM_STATEFUL_DOMAINS`/`FRONTEND_URL`/`VITE_API_URL` match the documented targets.

---

## 14. Performance & quality observations

**Performance**

- Single-table default read is a deliberate optimization; the 12-table merge path exists but is unreachable from the UI.
- `listReceipts` uses one query per table call, cached 180 s; no N+1 in list/stats (there is a regression test asserting query counts).
- Stats are computed twice: server (`/stats/summary`, unused) and client (every `items` change).
- `file_path` in list payloads can be huge (LONGTEXT/base64), directly affecting payload size and localStorage.
- 20 s polling on sales/income views plus 5 min global plus focus refresh.

**Maintainability**

- `App.jsx` (3,101 lines) and `AddDocumentModal.jsx` (2,211 lines) are the highest-risk files; no router, no state library, no hooks extraction.
- `filteredItems` and `getItemsForFolder` duplicate ~120 lines of filtering logic.
- Category/entity inference heuristics are spread across `dataMapper.js`, `App.jsx`, and seeders; they disagree in edge cases (e.g. `petc-income` maps to `inventory_items`).
- Table whitelists duplicated (S13).
- No CI, no frontend tests, no lint/typecheck; PHP tests are meaningful but `DatabaseSchemaTest` only asserts 11 of the 12 tables.

---

## 15. Development, startup, testing, deployment

### Startup (Windows, per `AGENTS.md` + `start-all.bat`)

```powershell
$php = 'C:\laragon\bin\php\php-8.3.37-Win32-vs16-x64\php.exe'
# BACKEND/
& $php artisan serve --host=127.0.0.1 --port=8000
# FRONTEND/
npm run dev        # port 3000
# repo root
start-all.bat      # backend + frontend + ngrok + health wait + published app
```

`start-all.bat` prefers `%LOCALAPPDATA%\Programs\ngrok\ngrok.exe`, starts the tunnel for port 8000, warns if nothing listens on MySQL 3306, waits on `/api/v1/health`, then opens the published app. `enable-autostart.bat` / `disable-autostart.bat` toggle a Startup-folder shortcut. While offline, `App.jsx` polls `/api/v1/health` every 10s and reconnects automatically. MySQL is managed by Laragon and is frequently stopped.

### Environment variables (names only)

- Backend: `APP_*`, `DB_*`, `SESSION_*`, `CACHE_STORE`, `QUEUE_CONNECTION`, `FILESYSTEM_DISK`, `SANCTUM_STATEFUL_DOMAINS`, `SANCTUM_TOKEN_EXPIRATION`, `FRONTEND_URL`, `GEMINI_API_KEY`, `MAIL_*`, `AWS_*`, `REDIS_*`.
- Frontend: `VITE_API_URL`, `VITE_BACKEND_DRIVER`.
- Note: `BACKEND/.env.example` says `DB_DATABASE=macrosync`; the working database is `km100` per `AGENTS.md`.

### Testing

```powershell
# BACKEND/  (MySQL must be running; wipes km100_test)
& $php artisan optimize:clear
& $php artisan test
# FRONTEND/
npm run build
# both
GET http://127.0.0.1:8000/api/v1/health   → database: connected
```

13 test files / 60 tests: `AuthTest` (13), `BranchAuthorizationTest` (3), `DatabaseSchemaTest` (6), `FileStorageTest` (10), `GeminiTest` (5), `HealthCheckTest` (2), `OcrTest` (2), `ReceiptCrudTest` (5), `SecurityHardeningTest` (7), `SystemRegressionTest` (5), plus 2 examples. There are **no frontend tests**.

### Deployment

- Frontend: Vercel project `km100`, Root Directory `FRONTEND`, **no Git integration**; deploy with `vercel deploy --prod` from the repo root (inherited).
- Production API target is a Vercel env var (`VITE_API_URL`), currently the ngrok tunnel **(inherited, unverified)**. `FRONTEND/.env.production` is reported by `SYSTEM_MAP.md` to point at `https://api.km100.ph/api/v1`; the file was not read this session, and either target may be what is actually deployed.
- `FRONTEND/vercel.json` rewrites all paths to `index.html`.
- Backend runs locally behind ngrok; CORS/stateful domains must include any new origin.
- Changing `.env`, `config/`, `routes/`, events or views requires `php artisan optimize:clear`.

---

## 16. Known limitations & incomplete features

1. **STC is not implemented** — `stc_expense_receipts` exists only in `receiptTypes.js` and the sidebar.
2. **`or_number` never persists** as a column.
3. **Password reset / email verification have no delivery channel.**
4. **`income_receipts`** is unused by the UI.
5. **`consumables-delivery`** id is referenced but undefined.
6. **No pagination controls**, no infinite scroll; 500-row default.
7. **No audit log, soft deletes, or stock ledger.**
8. **No server-side full 12-table read** from the UI (`forceFull` unused) — dedicated rows without a mirror are invisible.
9. **No CI, no frontend tests, no lint/typecheck.**
10. **Deployed site depends on a local Laravel process + ngrok tunnel.**
11. **Legacy Supabase commands and dumps remain** in the backend.

---

## 17. Areas requiring further investigation

- Whether `bootstrap/cache/config.php` is currently present (test-DB safety).
- Whether `BACKEND/public/storage` is a real symlink.
- Live DB state (schema-only vs seeded) and whether the mirror has drifted.
- Live Vercel bundle contents and the effective `VITE_API_URL`.
- Semantics of `department` vs `branch` in the UI: several components derive permissions from `department` substrings, while the server uses `branch`. A user whose `department` says "PETC" but whose `branch` is "All" sees a PETC-restricted sidebar yet receives all rows.
- Whether `folder` in `/files/upload` can escape the intended directory (relies on Flysystem normalization).
- Excel/large-export behavior with base64-heavy rows.

---

## 18. Development conventions & critical file index

### Conventions to follow

- Backend: controller → FormRequest → service → model; throw `ValidationException` / `AccessDeniedHttpException` / `NotFoundHttpException` rather than returning ad-hoc responses; keep the `{success, data, message}` envelope; bump the relevant cache version on writes.
- Frontend: React Native Web primitives (`View`, `Text`, `TouchableOpacity`, `TextInput`, `ScrollView`, `Modal`), styles from `createStyles(isLight)`; no DOM layout elements, no CSS framework; keep `App.jsx` as the state owner and pass props down; go through `backendAdapter`, never `fetch` directly; map snake_case only in `dataMapper.js`.
- Naming: DB `snake_case`, UI `camelCase`; `RECEIPT_TYPES` ids are kebab-case (`expenses-petc`), tables are snake_case; months are 3-letter uppercase.
- Branch values are exactly `PETC`, `Red Goose`, `Knoah Mari`, `All`.

### Files you will almost always touch

| Task | Files |
|---|---|
| Add a receipt table/type | `database/migrations/*`, `app/Models/*`, `app/Services/ReceiptService.php` (map + delete lists), `Store/UpdateReceiptRequest`, `ReceiptController::ALLOWED_TABLES`, `constants/receiptTypes.js`, `SidebarDirectory.jsx`, `App.jsx` (`ALL_RECEIPT_TABLES`, save mapping) |
| Auth / roles | `AuthController`, `AuthService`, `User`, `routes/api.php`, `AuthPortalView.jsx`, `App.jsx` (`handleAuthSubmit`, role flags) |
| Receipt read/write | `ReceiptController`, `ReceiptService`, `ReceiptResource`, `backendAdapter.js`, `App.jsx` (`fetchData`, save handlers) |
| OCR | `GeminiService`, `OcrService`, `GeminiController`, `OcrController`, `ocrService.js`, `AddDocumentModal.jsx`, `App.jsx` OCR states |
| Files | `FileController`, `FileStorageService`, `imageService.js`, `DocumentViewerModal.jsx` |
| Employee admin | `EmployeeController`, `EmployeeService`, `Employee*Request`, `AdminPortalPage.jsx`, `App.jsx` employee handlers |
| Styling/layout | `styles/themeStyles.js`, the relevant component, `TopHeader.jsx` |
| Deployment | `FRONTEND/vercel.json`, `.env` targets, `BACKEND/config/cors.php`, `config/sanctum.php` |
