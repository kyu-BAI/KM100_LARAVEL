# Upgrade Income Analytics Graphs in ComputedIncomeView & incomeAnalytics

## Original User Requirement
"for the income graphs of my system i am not happy with what it is currently, scan my entire system and then recomend graphs that best suits my system especially for the income part" -> User approved implementing our full recommendation: "you decide for yourself ill give you full permission just implement what you feels is the best for my system".

## Findings from Repository Inspection
- `FRONTEND/package.json` has no third-party charting library (`react-native-web`, `lucide-react`, `xlsx-js-style`, `tesseract.js`). All UI uses React Native Web primitives (`View`, `Text`, `TouchableOpacity`) and standard web SVG (`<svg>`, `<path>`, `<rect>`, `<line>`, `<circle>`, `<defs>`, `<linearGradient>`).
- `FRONTEND/src/utils/incomeAnalytics.js` already computes `buildIncomeSeries(items, periodKey, now)` returning `{ period, buckets, totals, undatedCount, recordCount, hasData }` where each bucket has `{ key, label, rangeLabel, startYMD, endYMD, sales, expenses, income }`.
- `FRONTEND/src/components/documents/ComputedIncomeView.jsx` currently renders only 3 KPI tiles and a basic `<View>`-rectangle `BrandedBars` chart (Sales vs Net Income, hiding Expenses, no trend line, no cumulative view, no margin %, no expense breakdown).

## Relevant Files
- `FRONTEND/src/utils/incomeAnalytics.js`
- `FRONTEND/src/components/documents/ComputedIncomeView.jsx`

## Required Implementation
1. Inspect `FRONTEND/src/utils/incomeAnalytics.js` and `FRONTEND/src/components/documents/ComputedIncomeView.jsx` first.
2. In `FRONTEND/src/utils/incomeAnalytics.js` (keep all existing exports and `buildIncomeSeries` return shape intact so `StoreFolderSummary.jsx` is unaffected):
   - Add `buildCumulativeIncomeSeries(buckets = [])`:
     - Computes running cumulative net income across `buckets`, returning `{ points: [{ key, label, rangeLabel, income, cumulative }], endTotal, peakTotal, lowestTotal }`.
   - Add `buildExpenseBreakdown(items = [], periodKey = 'monthly', now = new Date(), limit = 5)`:
     - Filters `items` where `classifyLedgerItem(item) === 'expenses'` and `ledgerDate(item)` falls inside the `buildWindow(periodKey, now)` buckets.
     - Aggregates by `item.establishment || item.description || 'General Expense'` (case-insensitive trimmed key, preserving display casing).
     - Sorts descending by amount, takes top `limit`, and returns `{ topItems: [{ name, amount, count, sharePct }], totalExpenses }`.
3. In `FRONTEND/src/components/documents/ComputedIncomeView.jsx`:
   - Keep existing props (`items`, `scopeLabel`, `isLight`, `isMobile`, `lastSyncedAt`, `isSyncing`, `onRefresh`, `palette`), `PeriodDropdown`, `AUTO` badge, `Refresh` button, and source audit trail.
   - Add a 4th KPI tile **NET MARGIN** (`totals.sales > 0 ? ((totals.income / totals.sales) * 100).toFixed(1) + '%' : '—'`, color-coded green >= 25%, amber >= 10%, red < 10%).
   - Replace `BrandedBars` with a clean **SVG Combo Chart (`SalesExpensesNetComboChart`)**:
     - Renders side-by-side **Sales** (`#10b981`) and **Expenses** (`#ef4444`) SVG bars per bucket, plus a **Net Income** SVG polyline + data point circles (brand primary color for >= 0, `#ef4444` for < 0) and a dashed `₱0` baseline when negative values exist.
     - Interactive tap/hover on each period column shows a crisp detail card (`Sales`, `Expenses`, `Net Income`, `Margin %`).
     - Handles zero-data / single-bucket edge cases cleanly without `NaN` or division by zero.
   - Below the primary combo chart, add a responsive 2-column row (`flexDirection: isMobile ? 'column' : 'row'`, `gap: 14`) with:
     - **Cumulative Net Income (Running Cash Flow) SVG Area Chart**: smooth SVG path + soft gradient fill + `₱0` reference line + current/peak summary.
     - **Top Expenses Breakdown Card**: top 5 expense sources for the active window with horizontal proportion bars, `₱` amount, `%` share, and count.
4. Do NOT install new npm dependencies. Do NOT modify `BACKEND/`, `StoreFolderSummary.jsx`, or `.env*` files.

## Acceptance Criteria
- All 4 period modes (`Daily`, `Weekly`, `Monthly`, `Yearly`) update the KPIs, Combo Chart, Cumulative Area Chart, and Top Expenses Breakdown accurately.
- No `NaN` SVG coordinates when `items` is empty or has only 1 bucket.
- Both light and dark themes + mobile (`isMobile`) layout render cleanly using RN-Web primitives + inline `<svg>`.
- `npm run build` in `FRONTEND/` exits 0.
