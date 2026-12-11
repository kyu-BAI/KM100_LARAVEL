# Task: Fix Remaining QA Findings (Round 2 — Final)

`km100-reviewer` caught 5 items that were missed or partially applied in the previous pass. Fix **every single one** and verify each fix directly by reading the exact lines back before finishing.

## Findings & Required Fixes

### 1. [Critical] Missing `useWindowDimensions` import in `StoreFolderSummary.jsx`
- **File:** `FRONTEND/src/components/documents/StoreFolderSummary.jsx` line 2
- **Fix:** Add `useWindowDimensions` to the `'react-native'` import:
  `import { View, Text, TouchableOpacity, ScrollView, useWindowDimensions } from 'react-native';`

### 2. [High] `KpiCard`, `MoneyFlowCard`, and `CompanyComparisonCard` ignore `cardBasis` / `cardMinWidth`
- **File:** `FRONTEND/src/components/documents/StoreFolderSummary.jsx`
- **Problem:** `StoreFolderSummary` passes `cardBasis` and `cardMinWidth` to `KpiCard` (lines 221–246), `MoneyFlowCard` (lines 319–376), and `CompanyComparisonCard` (lines 533–542), but those 3 components do not destructure or use `cardBasis` / `cardMinWidth` — they still hardcode `flexBasis: 0` and `minWidth: 0`.
- **Fix:**
  - In `KpiCard`: destructure `cardBasis = 0, cardMinWidth = 0` and use `flexBasis: cardBasis, minWidth: cardMinWidth`.
  - In `MoneyFlowCard`: destructure `cardBasis = 0, cardMinWidth = 0, isStacked = false` and use `flexBasis: cardBasis, minWidth: cardMinWidth, flexGrow: isStacked ? 1 : 6`.
  - In `CompanyComparisonCard`: destructure `cardBasis = 0, cardMinWidth = 0, isStacked = false` and use `flexBasis: cardBasis, minWidth: cardMinWidth, flexGrow: isStacked ? 1 : 4`.
  - Pass `isStacked={row2Stacked}` to both `MoneyFlowCard` and `CompanyComparisonCard` at their call sites.

### 3. [Medium] Branch Performance Summary table still has `horizontal={false}`
- **File:** `FRONTEND/src/components/documents/StoreFolderSummary.jsx` line 715
- **Fix:** Change `<ScrollView horizontal={false} showsHorizontalScrollIndicator={false}>` to:
  `<ScrollView horizontal={true} showsHorizontalScrollIndicator={true} contentContainerStyle={{ flexGrow: 1 }}>`

### 4. [Medium] Offline banner and toast strings in `App.jsx` have literal `?` instead of `—`, `…`, `·`
- **File:** `FRONTEND/src/App.jsx` lines 962, 989, 3175, 3212, 3228–3229, 3249
- **Problem:** Those strings currently contain literal `?` (e.g. `'Backend offline ? start it...'`, `'Checking?'`).
- **Fix:** Use JavaScript Unicode escapes (`\u2014` for `—`, `\u2026` for `…`, `\u00b7` for `·`) or valid UTF-8 characters so PowerShell/Node encoding never corrupts them:
  - Line 962: `'Backend offline \u2014 start it to load data.'` (or exact existing wording with `\u2014`)
  - Line 989: `'Still offline \u2014 run...'`
  - Line 3175: `'...to reconnect \u2014 no rebuild...'`
  - Line 3212: `'Wait about 10 seconds \u2014 this page...'`
  - Line 3228–3229: `'Checking connection\u2026'` and `'\u00b7 last checked ...'`
  - Line 3249: `'Checking\u2026'`
  Read those exact lines in `App.jsx` first so you preserve the exact surrounding text, only replacing the corrupted `?` characters with `\u2014`, `\u2026`, or `\u00b7`.

### 5. [Low] `TrendPill` inverted `new` color and `ChartTooltip` contrast
- **File:** `FRONTEND/src/components/documents/StoreFolderSummary.jsx` lines 198–205 and line 312
- **Fixes:**
  - In `TrendPill`: when `delta.kind === 'new'` and `invert` is `true`, use neutral slate colors (`isLight ? '#475569' : '#cbd5e1'` text, `isLight ? '#f1f5f9' : 'rgba(148,163,184,0.16)'` bg) instead of Emerald green.
  - In `ChartTooltip` (line 312): use theme-aware high-contrast colors so dark tooltip (`#0f172a` bg) uses `#34d399` / `#f87171` / `#a5b4fc` and light tooltip (`#ffffff` bg) uses `#059669` / `#dc2626` / `#4f46e5`.

## Mandatory Self-Verification Before Finishing
After editing:
1. Read `StoreFolderSummary.jsx` lines 1–10, 195–250, 300–380, 530–550, 710–725, 1005–1040 to confirm every single fix is actually written in the file.
2. Read `App.jsx` lines 958–995 and 3170–3255 to confirm zero literal `?` placeholders remain in those strings.
3. Run `Set-Location FRONTEND; npm run build` (must exit 0).
4. Run `git diff --check -- FRONTEND/src/index.css FRONTEND/src/App.jsx FRONTEND/src/components/navigation/TopHeader.jsx FRONTEND/src/components/documents/StoreFolderSummary.jsx` (must exit 0).
