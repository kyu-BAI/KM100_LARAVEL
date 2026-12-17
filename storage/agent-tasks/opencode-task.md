# Task: Sync `ComputedIncomeView` Top Summary Strip with Active `monthKey`, `week` Drill, and `dateKeyOf`

## Bug Analysis
In `FRONTEND/src/components/documents/ComputedIncomeView.jsx`:
1. `AnalyticsDashboard` emits `onPeriodChange({ year, month, monthNumber, monthKey, drill })` where `monthKey` is `'YYYY-MM'` (e.g. `'2026-12'`) and `drill` is `null` unless a specific day/week bar was drilled into.
2. `ComputedIncomeView`'s `scopedTotals` ignored `activePeriod.monthKey` and `drill?.type === 'week'`, falling back to `else if (year)` (`2026-`) whenever `drill` was `null`. As a result, while viewing **Dec 2026** (where PETC Expenses = `₱0.00` and `MONTH TOTAL` = `₱261,366.00`), the top 3 summary pills (`MONEY IN`, `MONEY OUT`, `NET INCOME`) summed the entire year 2026 and included a **Nov 2026** expense of `₱325.00` (`Scanned_EXP-PETC_8061`, `receipt_date: "2026-23-11"`).
3. `ComputedIncomeView` line 40 used raw `.slice(0, 10)` + `/^\d{4}-\d{2}-\d{2}$/` instead of `dateKeyOf(item)` from `./AnalyticsDashboard`, leaving swapped `YYYY-DD-MM` dates like `"2026-23-11"` unnormalized instead of `"2026-11-23"`.

## Required Fix in `FRONTEND/src/components/documents/ComputedIncomeView.jsx`
1. Import `dateKeyOf` alongside `AnalyticsDashboard, formatMoney` from `'./AnalyticsDashboard'`.
2. Initialize `activePeriod` to the current local month `{ year: now.getFullYear(), monthKey: `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`, drill: null }` so the initial render matches `AnalyticsDashboard`'s default month without a full-year flash.
3. In the `{ netItems, totals }` `useMemo`, normalize each item's date with `const date = dateKeyOf(item); if (!date) { undated += 1; continue; }` so swapped `YYYY-DD-MM` OCR dates like `"2026-23-11"` normalize identically to `"2026-11-23"` across Income, Expenses, and Sales.
4. In `scopedTotals`:
   - Handle `drill?.type === 'day' && drill.key` (`d === drill.key`)
   - Handle `drill?.type === 'week' && drill.startKey && drill.endKey` (`d >= drill.startKey && d <= drill.endKey`)
   - Handle `drill?.type === 'month' && drill.key` (`d.startsWith(drill.key)`)
   - Handle `activePeriod.monthKey` (`d.startsWith(activePeriod.monthKey)`)
   - Fall back to `year` (`d.startsWith(`${year}-`)`) only if `monthKey` is absent.
   - Round `sales`, `expenses`, and `net` to 2 decimal places (`Math.round(v * 100) / 100`) to avoid floating-point drift.

## Restrictions
- Edit ONLY `FRONTEND/src/components/documents/ComputedIncomeView.jsx`.
- Run `npm run build` in `FRONTEND/` to verify.
