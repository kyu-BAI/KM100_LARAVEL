# KM100 / MacroSync — AI Development Guide

> Practical rules for any agent (Freebuff, OpenCode, Antigravity workers) making changes to this repository.
> Read `docs/AI_SYSTEM_KNOWLEDGE.md` first for architecture, file paths and verified findings.
>
> This guide is documentation only. Nothing in it modifies application behaviour.

---

## 1. Non-negotiables

1. **Understand before editing.** Read the frontend handler *and* the backend route/controller/service/model it calls. Never invent a table, column, endpoint or field.
2. **Preserve working behaviour.** Prefer targeted edits over rewrites. Do not delete features, endpoints, response keys or DB columns as a side effect.
3. **No unrequested scope.** No drive-by refactors, renames, dependency upgrades, formatting sweeps, or "while I'm here" changes.
4. **Secrets stay secret.** Never read, print, copy or commit `.env*` values, API keys, tokens, or credentials. `.env.example` files are safe (names only). `BACKEND/phpunit.xml` contains committed credentials — never reproduce them.
5. **Database caution.** No `migrate:fresh`, `db:wipe`, truncation, resets, or seeds against a real database without explicit approval. `php artisan test` uses `RefreshDatabase` and **deletes** the target DB's data.
6. **Git caution.** No commits, pushes, resets, or discarding user changes unless asked.
7. **Report honestly.** If a check could not run, say so; never present an unrun test as passing.

---

## 2. Before implementing

1. Restate the requested behaviour in one or two sentences (including edge cases the request implies).
2. Locate the files:

| Layer | Where to look |
|---|---|
| UI state / handlers | `FRONTEND/src/App.jsx` (search the handler name) |
| Presentational component | `FRONTEND/src/components/<area>/<Component>.jsx` |
| API transport | `FRONTEND/src/services/api.js` |
| Typed operations | `FRONTEND/src/services/backendAdapter.js` |
| snake_case ↔ camelCase | `FRONTEND/src/services/dataMapper.js` |
| Receipt type → table | `FRONTEND/src/constants/receiptTypes.js` |
| Route | `BACKEND/routes/api.php` |
| Controller | `BACKEND/app/Http/Controllers/Api/V1/*` |
| Validation | `BACKEND/app/Http/Requests/V1/*` |
| Business rules | `BACKEND/app/Services/*` |
| Model / table | `BACKEND/app/Models/*`, `BACKEND/database/migrations/*` |
| Response shape | `BACKEND/app/Http/Resources/V1/*` |

3. Trace the whole path: user action → component prop → `App.jsx` handler → `backendAdapter` → `api.js` → route → middleware → controller → request → service → model → DB → resource → state update → render.
4. Identify blast radius: shared service methods, cache keys, mirrored tables, component props, branch scoping, and existing tests.
5. Write down acceptance criteria and the exact checks you will run.

---

## 3. Implementation rules by layer

### Backend

- Keep controllers thin: validate in FormRequests, decide in services, persist via Eloquent.
- Return the standard envelope: `{ success: true, data: …, message: … }`; errors already normalize to 401/403/404/422/500 JSON via `bootstrap/app.php`.
- Use the existing exceptions:
  - validation → `ValidationException::withMessages([...])`
  - ownership/role → `AccessDeniedHttpException` (maps to 403)
  - missing row → `NotFoundHttpException` (maps to 404)
- **Branch scoping is server-side and mandatory.** Any new read/write path for receipt data must respect `$user->isEmployee() && branch not in ['', 'all']`. Do not rely on frontend filters.
- Cache: if you change the item shape or filters, bump the cache key rather than trusting old entries (`receipts:version`, `stats:v…`, `employees:version`). Any write must invalidate the relevant version.
- Transactions: keep the dedicated-row + `inventory_items` mirror atomic (copy the pattern in `ReceiptService::createReceipt`/`updateReceipt`/`bulkDeleteReceipts`). If you touch delete, consider fixing the missing transaction rather than adding another non-atomic path.
- Table whitelists live in five places. If you add/remove a table, update **all** of them in one change:
  1. `ReceiptController::ALLOWED_TABLES`
  2. `StoreReceiptRequest`
  3. `UpdateReceiptRequest`
  4. `BulkDeleteReceiptRequest`
  5. `ReceiptService::resolveModelClass` + `deleteReceipt`/`bulkDeleteReceipts` cleanup arrays
  plus `FRONTEND/src/constants/receiptTypes.js`, `SidebarDirectory.jsx`, and `App.jsx::ALL_RECEIPT_TABLES`.
- Add a migration rather than editing an existing one. Never edit already-applied migrations.
- Do not add a dependency when an existing service/helper covers the need.

### Frontend

- `App.jsx` owns state; components receive props. Put new behaviour in `App.jsx` and pass a prop — do not add local business state in a child.
- Use React Native Web primitives and `createStyles(isLight)` from `src/styles/themeStyles.js`. No Tailwind, no raw `<div>` layout, no new CSS files.
- All HTTP goes through `services/api.js`; UI code calls `backendAdapter` only.
- All DB↔UI field translation belongs in `dataMapper.js`. Do not hand-map snake_case in components.
- Handle all three states: loading, error (rollback optimistic updates and show a notice), success. Follow the existing optimistic-then-rollback pattern in the save handlers.
- Employee/admin differences are driven by `isAdmin`/`isEmployee` and the branch flags passed from `App.jsx`. Keep any new UI consistent with those, and remember they are cosmetic only — enforce the rule on the server.
- If you change the persisted item shape, bump the client cache prefix (`petc_cache_v3` → `v4`) instead of trusting stale localStorage.
- Do not add a router or state library unless explicitly requested; the app is intentionally a single orchestrator.

### Database

- UUID primary keys (`HasUuids`), string non-incrementing keys, `user_id` FK `ON DELETE SET NULL`.
- Receipt tables must extend `App\Models\BaseReceipt`; only set `$table`.
- Keep `amount`/`quantity` decimal(12,2)/(10,2), `receipt_date`/`year`/`month` strings, `tags`/`preview_data` JSON, `file_path` LONGTEXT.
- Adding a table requires a migration, a model, the service map, whitelists, and frontend constants (see above).
- Never store secrets or PII in `preview_data`.

---

## 4. Known traps (verified)

| Trap | Why it bites | Safe approach |
|---|---|---|
| `php artisan test` with cached config | `bootstrap/cache/config.php` can pin `km100`; `RefreshDatabase` then wipes the dev DB | Run `php artisan optimize:clear` first; confirm the target DB before testing; treat the test DB as disposable, never `km100` |
| `or_number` | Sent by the frontend, absent from both receipt FormRequests → silently stripped | If OR numbers are needed, add a column + migration + rules + mapper; do not assume it persists |
| `forceFull` | `fetchData(_, true)` queries all 12 tables, but no caller passes `true`; rows without a mirror never appear | If dedicated-table data must be shown, wire the call deliberately and measure payload cost |
| Backend OCR rejection | `is_receipt=false` returns HTTP 200 with `data:null`; `ocrService` then falls back to Tesseract and reports success | Fix the contract (e.g. return 422 or honour `is_receipt`) rather than bypassing review |
| Branch `All` | Treated as unrestricted in scoping; only admins may hold it | `/auth/register` is admin-only and `/auth/profile` rejects branch changes by employees; assign employee branches through `/employees` |
| `POST /receipts` with an `id` | Updates the existing row (upsert) after only checking the incoming entity | For true creates, do not send `id`; if touching this, add ownership checks |
| STC | `stc_expense_receipts` exists only in the UI | Do not "fix" it with a frontend-only change; it needs migration + model + whitelists, or removal from nav |
| Two table concepts | `department` drives UI visibility; `branch` drives server scope | Keep both consistent when creating/updating users |
| Dev proxy | `vite.config.js` proxies to `:5000`, backend runs `:8000` | Use absolute `VITE_API_URL`; retarget the proxy if you introduce relative calls |
| Cache staleness | Client cache + 180 s server cache + version key | After a write, rely on the version bump; after manual DB edits, expect stale reads |
| Broad CORS | `*.vercel.app` with credentials | Adding an origin also needs `SANCTUM_STATEFUL_DOMAINS`; do not widen patterns further |

---

## 5. Verification

### Minimum by change type

| Change | Required check |
|---|---|
| Backend PHP | `php artisan optimize:clear` then `php artisan test` (MySQL running, test DB confirmed) |
| Frontend JSX/JS | `npm run build` in `FRONTEND/` |
| Both / API contract | `GET http://127.0.0.1:8000/api/v1/health` → `database: connected`, plus a manual call of the touched endpoint if feasible |
| Config/routes/env | `php artisan optimize:clear` (cached config/routes otherwise hide changes) |

### Rules for checks

- Preserve exit status when piping output; inspect failures rather than filtering them away.
- Do not weaken or skip a failing test to make a run green.
- Do not claim a UI change "works" if you only built it; say it was not visually verified and what the user should check.
- Re-run the affected check after a repair; earlier passes do not cover later edits.
- If MySQL/ngrok/ngrok binary is unavailable, report which checks could not run.

### Existing test map (`BACKEND/tests/Feature`)

`AuthTest` (login/portal/rate limit/reset/profile), `BranchAuthorizationTest` (scoping and employee restrictions), `DatabaseSchemaTest` (tables, UUIDs, FK behaviour, decimals/JSON, model CRUD), `FileStorageTest` (upload/download/traversal/branch), `GeminiTest` (health/generate/vision/errors), `OcrTest`, `ReceiptCrudTest` (create/list/update/delete/bulk), `SecurityHardeningTest` (enumeration, base64, cross-branch file/record, invalid table, token expiry), `SystemRegressionTest` (token expiry, pagination/search, income CRUD, malformed OCR, query counts), `HealthCheckTest`.

When changing receipt, auth, branch or file behaviour, extend the matching test. There is no frontend test framework — do not invent one for a small change.

---

## 6. After implementing

1. `git diff` (and `git status`) — confirm only intended files changed and no `.env*`, lockfiles, dumps, or generated assets were touched.
2. Re-read each changed hunk for: branch scoping, cache invalidation, mirror consistency, response envelope, null/empty handling, and mobile/desktop rendering paths.
3. Run the checks from §5 and record actual results.
4. Security pass: authorization on the new path, mass-assignment fields, file handling, error messages, secrets.
5. Regression pass: does any shared handler/component now behave differently? Does any consumer of a changed prop/field break?
6. Report:
   - what changed and why (short),
   - every changed file path,
   - commands run and their results,
   - anything not verified, unresolved, or risky,
   - follow-ups you deliberately did not do.

---

## 7. Safe patterns to copy

**Server-side branch guard (read):**

```php
if ($user->isEmployee() && !empty($user->branch) && strtolower(trim($user->branch)) !== 'all') {
    $query->where('entity', trim($user->branch));
}
```

**Dual write (inside one transaction):**

```php
DB::transaction(function () use ($modelClass, $tableName, $data) {
    $saved = $modelClass::create($data);
    if ($tableName !== 'inventory_items') {
        InventoryItem::create(['id' => $saved->id] + $data);
    }
    return $saved;
});
$this->invalidateReceiptCache();
```

**Optimistic UI with rollback:**

```js
setItems(prev => { const next = [mapped, ...prev.filter(i => i.id !== id)];
  saveCachedItems(next, currentUser); return next; });
backend.createReceipt(record, table).then(res => { if (res?.error) throw new Error(...); })
  .catch(err => { setItems(prev => { const back = prev.filter(i => i.id !== id);
    saveCachedItems(back, currentUser); return back; });
    showNotice(err.message, 'error'); });
```

**Cache version bump:**

```php
Cache::increment('receipts:version'); // fallback: Cache::put('receipts:version', time())
```

---

## 8. Working with the existing agent pipeline

Current setup (do not modify these files):

- **Antigravity** — main orchestrator: plans, writes `storage/agent-tasks/opencode-task.md`, runs `scripts/run-opencode.ps1`, verifies, coordinates QA, reports.
- **OpenCode CLI** — implementation worker; owns edits while it runs.
- **`km100-reviewer`** — read-only QA subagent (`.agents/agents/km100-reviewer.md`); returns `APPROVED` or `NEEDS FIXES`, never edits.
- **Freebuff** — an additional agent with direct repo access.

Rules for coexisting:

1. **One writer at a time.** Before editing, confirm no OpenCode run is in progress (no active task file being processed, no unexpected modified files).
2. **Do not edit** `AGENTS.md`, `.agents/**`, `scripts/**`, `storage/agent-tasks/**`, or OpenCode/Antigravity configuration unless explicitly asked.
3. **Do not write `storage/agent-tasks/opencode-task.md`** unless acting as orchestrator; if you do, leave existing content intact for other agents.
4. **Leave the tree clean and legible:** no temp files, no debug logs, no half-finished migrations.
5. **Report in the format the orchestrator expects** (§6) so Antigravity/reviewer can consume it without re-deriving context.
6. If you detect another agent's in-progress changes, stop and report instead of overwriting.

---

## 9. Definition of done

- The requested behaviour exists and nothing else changed materially.
- Server-side validation and authorization cover the new path.
- Cache and mirror invariants hold.
- Relevant checks were run, or their absence is explicitly reported.
- Changed paths and residual risks are listed.
- No secrets, no DB destruction, no unrelated refactors, no unapproved commits.
