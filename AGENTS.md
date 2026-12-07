# KM100 / MacroSync — Agent Context

Multi-branch inventory + scanned-receipt system for KM100 Skills & Training Center.
Branches: **PETC**, **Knoah Mari**, **Red Goose**, **STC**. Employee accounts can be assigned to any of the four; STC receipts are still half-wired (see Gotchas).
Roles: `admin` (all branches, user management) and `employee` (server-scoped to their branch).

## Development rules

- Inspect the relevant code first; understand the architecture before implementing. Never invent a table, endpoint, column, or feature — verify it exists.
- Preserve existing functionality. No rewrites or deletions of working behavior without explicit approval; prefer targeted edits over file rewrites.
- Reuse existing services/helpers/components instead of duplicating logic, and match current patterns (Laravel service classes, RN-Web primitives, `themeStyles.js`). No new dependency without a concrete reason.
- Security, performance, maintainability, and scalability are requirements, not polish: secrets stay server-side, never printed, committed, or pasted into chat; never overwrite `.env*` files.
- Workflow for every task: analyze → list affected files/dependencies → state the proposed approach → implement → run the relevant checks (`artisan test`, `npm run build`, health endpoint) → self-review for regressions → report changed paths and anything unresolved.
- Never run destructive DB operations or remove functionality without approval. Verify before reporting completion; report incomplete work and unresolved errors honestly.
- Keep docs in sync when architecture changes: `README.md`, `SYSTEM_MAP.md`, and this file. Give full file paths for every proposed fix.

## Commands (Windows)

`php` is **not on PATH**. Use the Laragon binary:

```powershell
$php = 'C:\laragon\bin\php\php-8.3.37-Win32-vs16-x64\php.exe'

# Backend — run from BACKEND/
& $php artisan serve --host=127.0.0.1 --port=8000
& $php artisan test                 # needs MySQL running; uses km100_test
& $php artisan migrate:status
& $php artisan route:list --except-vendor
& $php artisan optimize:clear       # REQUIRED after editing config/ or routes/
& $php vendor\bin\pint              # only formatter configured (PHP)

# Frontend — run from FRONTEND/
npm run dev                        # port 3000
npm run build                      # the only frontend check; no lint/typecheck script

# Deploy — run from REPO ROOT (Vercel Root Directory is FRONTEND)
vercel deploy --prod
```

Repo-root `.bat` helpers start everything: `start-all.bat` (MySQL 3306 check → backend 8000 + frontend 3000 + ngrok → waits for `/api/v1/health` → opens the published app), `start-backend.bat`, `start-frontend.bat`. `enable-autostart.bat` / `disable-autostart.bat` add or remove a Startup-folder shortcut to `start-all.bat`.
MySQL is managed by Laragon and is often **not running** — start it before migrations/tests/live API checks.

## Verification

- Backend change: `& $php artisan test`. It uses `RefreshDatabase` against **`km100_test`** (credentials in `BACKEND/phpunit.xml`) and **wipes that DB** — keep it separate from `km100`.
- Frontend change: `npm run build` (Vite). There is no ESLint/Jest/TypeScript.
- Both: hit `GET http://127.0.0.1:8000/api/v1/health` (expects `database: connected`).
- Config/routes/events/views are cached in `BACKEND/bootstrap/cache/`; stale routes or env changes mean run `optimize:clear` first.

## Architecture (non-obvious parts)

- **`FRONTEND/src/App.jsx` is the app.** It is a ~2.9k-line orchestrator holding auth, fetching, filtering, OCR, CRUD, and cache. Everything under `components/` is presentational and receives props from `App.jsx` — new behavior usually means state + handler in `App.jsx` plus a prop, not local state in the child.
- `react-native` is aliased to `react-native-web` (`FRONTEND/vite.config.js`); use RN primitives (`View`, `Text`, `TouchableOpacity`) and `styles/themeStyles.js` (light theme only), not DOM elements or Tailwind.
- **Per-establishment branding:** `FRONTEND/src/constants/branding.js` holds the palette for each branch (PETC navy, Knoah Mari teal, Red Goose red, STC charcoal; `km100` orange is the corporate/admin default). `getBrandForUser(user)` resolves the logged-in account's brand from `assignedBranch`/`branch`/`department`, `App.jsx` passes `brand.palette` into `createStyles(isLight, palette)`, and the same palette is passed to components as the `palette` prop for their inline accents. Logos are vector redraws in `FRONTEND/src/constants/brandLogos.js` (SVG data URIs) rendered through `components/brand/BrandLogo.jsx`; never hardcode a branch's hex colour or logo path in a component.
- Only `src/services/backendAdapter.js` talks to Laravel. `api.js` handles Sanctum (`/sanctum/csrf-cookie` + Bearer `km100_auth_token` in `localStorage`); a 401 clears the session. `dataMapper.js` is the snake_case ↔ camelCase boundary.
- **Read path:** `fetchData()` queries only `inventory_items` by default; `fetchData(_, true)` queries all 12 tables and merges by `id`, with dedicated-table rows overriding the master copy. Background refresh: 60s on tab focus, 5min timer.
- **Write path:** `POST /receipts { table }` → whitelist validation → DB transaction that upserts the dedicated table **and** an `inventory_items` row with the same UUID. `PUT` mirrors only if the mirror exists. Delete is **admin-only**; deleting a dedicated row removes the mirror, deleting the master removes the id from all 11 dedicated tables.
- **Caching:** server `Cache::remember` — receipts 180s (keyed by `receipts:v{version}:{userScope}:{filterHash}`), stats 120s, employees 300s; every write bumps `receipts:version`. Client cache is `petc_cache_v3` per user/branch. If you change item shape, bump the cache version rather than trusting stale entries.
- **Income is derived, never stored:** the Income view (`components/documents/ComputedIncomeView.jsx` + `utils/incomeAnalytics.js`) computes `sales − expenses` per branch from Sales-category rows (sales + emission) and Expense-category rows only; consumables, vouchers, insurance and the old manually typed income rows are deliberately excluded. The Store Summary dashboard (`components/documents/StoreFolderSummary.jsx`) reuses `classifyLedgerItem` and uses the same derivation for its Income card, the header `Income` pill and the per-month Money In/Out chart; `App.jsx` builds `incomeLedgerItems` for the open branch folder and passes it in. No backend endpoint or stored total is involved. Dropdown periods: Daily = last 30 days, Weekly = Monday-start 12 weeks (each week shows its Monday–Sunday range), Monthly = 12 months, Yearly = 5 years. Records without a readable `receipt_date` are counted as `undatedCount` and excluded.
- **Auth:** server-side rate limiting in `AuthService` (5 attempts/min per email+IP for login/register), `role=admin` required for the admin portal, and admin self-registration is bootstrap-guarded. Branch scoping is enforced on the server via `entity`; never rely on client filters for security.

## Data model

12 tables. All receipt models extend `App\Models\BaseReceipt` (UUID PK, shared columns, JSON `preview_data`/`tags`, `file_path` LONGTEXT because images can be base64).

`inventory_items` is the master/mirror. Dedicated tables: `petc_sales_receipts`, `petc_insurance_receipts`, `petc_expense_receipts`, `red_goose_expense_receipts`, `knoah_mari_expense_receipts`, `consumables_receipts`, `voucher_receipts`, `petc_income_receipts`, `red_goose_income_receipts`, `knoah_mari_income_receipts`, `income_receipts` (allowed by the API but no frontend type writes it).

Multiple frontend `RECEIPT_TYPES` can share one table, and several map to `inventory_items` (all sales/income types). `RECEIPT_TYPES` has 15 entries covering 12 tables — don't assume a 1:1 mapping.

### Adding or renaming a receipt table — touch all of these

1. `BACKEND/database/migrations/*` (create table).
2. `BACKEND/app/Models/<Name>.php` extending `BaseReceipt`.
3. `BACKEND/app/Services/ReceiptService.php` → `$tableModels` map (throws on unknown tables) **and** the hardcoded table lists in `getSystemStats()` / `deleteReceipt()`.
4. `BACKEND/app/Http/Requests/V1/StoreReceiptRequest.php` + `UpdateReceiptRequest.php` → `table` `in:` whitelist.
5. `FRONTEND/src/constants/receiptTypes.js` (+ `SidebarDirectory.jsx` entries).
6. `FRONTEND/src/App.jsx` → `ALL_RECEIPT_TABLES`.

## Environment / deploy

- Frontend: `VITE_API_URL` + `VITE_BACKEND_DRIVER=laravel` (`FRONTEND/.env*`). No Supabase SDK; `services/supabase.js` is a throwing stub and the `km100:*supabase*` artisan commands are one-way migration leftovers.
- Prod frontend `.env.production` targets `https://api.km100.ph/api/v1`; `index.html` canonical/OG URLs point at `https://km100-six.vercel.app`; ngrok tunnel is `steam-cannot-unluckily.ngrok-free.dev`. Multiple targets exist — confirm which is live before debugging CORS.
- Vercel: SPA rewrite in `FRONTEND/vercel.json`; CORS allows localhost:3000/5173 and `*.vercel.app`. A new origin also needs `SANCTUM_STATEFUL_DOMAINS` and `config/cors.php`.
- Vite dev proxy points at port **5000** while the backend serves **8000**; the app uses absolute `VITE_API_URL`, so the proxy is effectively dead. Retarget it rather than assuming it works.
- `BACKEND/.env.example` says `DB_DATABASE=macrosync`, but the real DB is `km100`. Trust `.env`, not the example.

## Gotchas

- **STC receipts are broken:** `stc_expense_receipts` exists in `receiptTypes.js` and the sidebar but has no migration, model, or API whitelist entry — saving an STC expense fails. STC *employee accounts* are supported (`branch`/`department` = `STC`) and see the STC establishment; only expense persistence is missing.
- **`or_number` is dropped:** the frontend sends it, but it is absent from both receipt requests, so `validated()` strips it; it only survives in `notes`/`preview_data`.
- `consumables-delivery` is checked in `App.jsx` but is not a defined `RECEIPT_TYPE`.
- Password reset generates a token but never sends mail (`MAIL_MAILER=log`), and `EmployeeService::deleteEmployee` hard-deletes users.
- Gemini OCR: `GEMINI_API_KEY` is server-side only; OCR endpoints are throttled 15/min. Models fall back 2.5 → 2.0 → 1.5 Flash, then the browser Tesseract fallback runs on failure — partial OCR results are expected and must be reviewable before save.
- Do not paste secrets in chat. `BACKEND/.env` holds live DB/Gemini credentials and is gitignored; only `.env.example` files are tracked. Hardcoded Supabase fallbacks and default seeded passwords (`admin@km100.ph`, `*@km100.ph`) still exist — rotate for production.
- Seeded admin creation is `& $php artisan km100:create-admin`.
- **Production deploy auto-runs from GitHub, manual fallback exists.** The live site `https://km100receiptsystem.vercel.app` is the Vercel project `km100_receipt_system` (team `kyubi-s-projects`, Root Directory `FRONTEND`). Git integration is now connected (`km100receiptsystem-git-main-kyubi-s-projects.vercel.app`), so a push to `main` builds and deploys production automatically. Manual fallback: `vercel deploy --prod` from the **repo root** (the project resolves `FRONTEND` itself; deploying from inside `FRONTEND` fails with "Root Directory FRONTEND does not exist"). The repo-root `.vercel/project.json` is linked to `km100_receipt_system`; it previously pointed at a `km100` project (`prj_z0oZ…`) that was not in the team scope. `VITE_API_URL` is a Vercel env var (production/preview), currently the ngrok tunnel.
- **The site depends on the local backend + ngrok tunnel.** If the PC sleeps or the tunnel stops, the published app cannot log in or load data. `App.jsx` shows an offline banner with the API target, the start steps, and polls `/health` every 10s while offline, so it recovers by itself once `start-all.bat` is running (toast only fires on the transition, not on every background refresh). PATH `ngrok` is 3.3.1 and cannot read the v3 config; use `%LOCALAPPDATA%\Programs\ngrok\ngrok.exe` (3.39.13). `start-all.bat` prefers the newer binary.
- The old published bundle (replaced 2026-12-02) was a Supabase build pointing at `vgiqeackhpxhmyozlcux.supabase.co`. If stale data ever reappears, check the deployed bundle for that URL.

## Autonomy policy (local dev)

Allowed without asking: read/write repo files, run commands, start/stop local services, install deps,
run migrations/seeds on `km100`/`km100_test` (back up first), commit, push feature branches, open PRs.
Confirm first: push/merge to `main`, production deploys, destructive production DB ops, secret rotation/deletion.

# KM100 PROJECT GUIDELINES

## Project Structure

- BACKEND contains the Laravel API.
- FRONTEND contains the React application.
- Keep backend and frontend responsibilities separate.
- Inspect existing implementations before creating new modules.

## Development Rules

- Follow existing naming conventions and architecture.
- Preserve existing functionality unless the task requires a change.
- Validate data on the backend.
- Keep frontend API requests compatible with backend routes.
- Avoid duplicate services, components, and business logic.
- Add tests for important behavior.
- Do not introduce unnecessary dependencies.

## Database Rules

- Review existing migrations and models before changing the schema.
- Preserve existing data relationships.
- Never run destructive migrations without approval.
- Never assume the active database is local or disposable.

## Security Rules

- Never commit .env files or credentials.
- Never hardcode API keys.
- Validate and authorize sensitive operations on the backend.
- Do not expose private user information in logs or API responses.

## Completion Requirements

- List all changed files.
- Report tests actually executed.
- Identify incomplete work and known risks.