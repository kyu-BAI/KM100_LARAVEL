# KM100 MacroSync (Laravel 11 & React Vite)

Comprehensive Multi-Branch Inventory and Scanned Receipt Management System with role-based access control, dual-table synchronization, and zero-lag scoped caching.

---

## 🏛️ System Architecture

* **Backend (`/BACKEND`):**
  * **Framework:** Laravel 11 with PHP 8.3+
  * **Database:** MySQL 8.4 (`km100`) with InnoDB transactions
  * **Authentication:** Laravel Sanctum (Stateful Session Cookie + Bearer Token)
  * **API Version:** RESTful `/api/v1` endpoints with role-based branch scoping
  * **OCR & AI:** Integrated Google Gemini 1.5 Flash Vision & Tesseract OCR pipelines

* **Frontend (`/FRONTEND`):**
  * **Framework:** React 19 SPA with Vite
  * **Styling:** React Native for Web with unified responsive themes
  * **Caching:** Client-side user/branch scoped cache (`petc_cache_v3`) for 0ms account switching
  * **API Client:** Dedicated REST adapter connecting exclusively to Laravel `/api/v1`

---

## 🚀 Quick Start (Windows)

Use the pre-configured root batch scripts:

* **Start Everything (Backend + Frontend + Tunnel + published app):**
  ```cmd
  start-all.bat
  ```
  It warns if MySQL is not listening on 3306, waits for `GET /api/v1/health`, then opens the
  published app. The deployed site reconnects on its own within ~10s once the tunnel is up.
* **Start KM100 automatically after login/restart:**
  ```cmd
  enable-autostart.bat
  disable-autostart.bat
  ```
* **Start Backend Only (`http://127.0.0.1:8000`):**
  ```cmd
  start-backend.bat
  ```
* **Start Frontend Only (`http://localhost:3000`):**
  ```cmd
  start-frontend.bat
  ```
* **Supabase-to-MySQL Migration Tool:**
  ```cmd
  transfer-supabase-to-mysql.bat
  ```

---

## 🔒 Branch Access & Role Scoping

| Account Role | Branch Access | Document Scope |
| :--- | :--- | :--- |
| **Administrator** | All Branches | Full system access to all documents, audit logs, and employee creation |
| **Employee Staff** | **Knoah Mari** | Exclusively filtered to Knoah Mari branch expense receipts |
| **Employee Staff** | **Red Goose** | Exclusively filtered to Red Goose branch expense receipts |
| **Employee Staff** | **PETC** | Exclusively filtered to PETC branch expense & sales receipts |
| **Employee Staff** | **STC** | Exclusively filtered to STC expenses & vouchers |

### 🎨 Establishment branding

Each account signs in to its own establishment, identified by the logo and the
brand palette used across the shell:

| Establishment | Logo | Palette |
| :--- | :--- | :--- |
| **KM100** (admin / sign-in) | KM100 corporate roundel | Orange `#F58220` |
| **PETC** | PETC navy roundel | Navy `#223C87` |
| **Knoah Mari** | Teal plaque | Teal `#3E8C9B` |
| **Red Goose** | Red plaque | Red `#E2231A` |
| **STC** | KM100 skills & training roundel | Charcoal `#3C3C3B` |

Palettes live in `FRONTEND/src/constants/branding.js`, logo artwork in
`FRONTEND/src/constants/brandLogos.js`, and both are applied automatically from
the signed-in user's branch.

---

## 📦 Environment Setup

1. **Backend:**
   * Copy `BACKEND/.env.example` to `BACKEND/.env`
   * Configure MySQL database credentials (`DB_DATABASE=km100`)
   * Run migrations: `php artisan migrate`
   * Link the public storage disk so scanned receipts are served at `/storage/...`: `php artisan storage:link`
     (Windows: if `BACKEND/public/storage` already exists as a plain folder, remove it first and run `mklink /J "BACKEND\public\storage" "BACKEND\storage\app\public"` — a missing link is why receipt photos show as broken images.)

2. **Frontend:**
   * Copy `FRONTEND/.env.example` to `FRONTEND/.env`
   * Set `VITE_API_URL=http://localhost:8000/api/v1`
   * Run `npm install` and `npm run dev`
