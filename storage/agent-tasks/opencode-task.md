# Task: Remove redundant Income header texts and display only "INCOME"

## Original User Requirement
"remove the redundant income texts at the top in this modal just put the text "INCOME""

## Findings from Repository Inspection
In the Income view, two stacked headers currently repeat the same information:
1. `FRONTEND/src/components/documents/SalesIncomeCalendarView.jsx` (lines 253-301):
   - When `!isSales`, the top card displays `Income`, subtitle `Sales minus expenses for ${scopeLabel}`, and a right-side pill `Sales − Expenses`.
2. `FRONTEND/src/components/documents/ComputedIncomeView.jsx` (lines 547-557):
   - Immediately below that card, it renders another header block with `Income · auto-calculated` and `${scopeText} · sales − expenses`.
   - `ComputedIncomeView` is only used in `SalesIncomeCalendarView.jsx`.

## Relevant File Paths
- `FRONTEND/src/components/documents/SalesIncomeCalendarView.jsx`
- `FRONTEND/src/components/documents/ComputedIncomeView.jsx`

## Required Implementation
1. Inspect `FRONTEND/src/components/documents/SalesIncomeCalendarView.jsx` and `FRONTEND/src/components/documents/ComputedIncomeView.jsx` before editing.
2. In `FRONTEND/src/components/documents/SalesIncomeCalendarView.jsx`:
   - When `!isSales` (Income view), render only `"INCOME"` as the header text in the top card (remove the `Sales minus expenses...` subtitle and remove the `Sales − Expenses` right-side pill/container when `!isSales`).
   - Preserve the `isSales` header (`Daily Sales`, recorded days/total subtitle, and `Add Daily Sales` button) completely unchanged.
3. In `FRONTEND/src/components/documents/ComputedIncomeView.jsx`:
   - Remove the redundant `Income · auto-calculated` / `${scopeText} · sales − expenses` header block (and clean up `scopeText` if it becomes unused).
   - Keep all KPI tiles, chart, period dropdown, expense breakdown, and source trail unchanged.

## Explicit Restrictions
- Do not perform unrelated refactoring.
- Do not modify `Daily Sales` behavior or styling.
- Preserve existing React Native Web (`View`, `Text`) primitives and theme styling.

## Acceptance Criteria
- Viewing the Income tab shows `"INCOME"` in the top header card with no redundant `"Sales minus expenses..."`, `"Sales − Expenses"`, `"Income · auto-calculated"`, or `"<branch> only · sales − expenses"` text.
- Viewing the Sales tab remains unchanged.
- `npm run build` in `FRONTEND/` passes with exit code 0.

## Required Tests
- Run `npm run build` inside `FRONTEND/`.
