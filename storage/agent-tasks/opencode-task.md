# Fix Misleading "Empty Database" State When Backend Is Unreachable

## Original User Requirement
When opening the website while Laragon/MySQL is running (and data exists in the database), the site shows "No files or documents currently in system / Your inventory database is currently empty" whenever the backend API / ngrok tunnel is unreachable.

## Findings from Repository Inspection
- In `FRONTEND/src/App.jsx` around lines 769–776 inside `fetchData`:
  When `!anySuccess` (the API could not be reached), `fetchData` clears `items` (`setItems([])`), clears cache, sets `setCacheSyncLabel('Offline')`, and finishes without notifying the user or showing an unreachable-backend banner.
- As a result, the empty-state UI renders "No files or documents currently in system" even though MySQL (`km100`) still has data and the real problem is that the Laravel server (port 8000) or ngrok tunnel is offline.

## Relevant File
- `FRONTEND/src/App.jsx`

## Required Implementation
1. Inspect `FRONTEND/src/App.jsx` around `fetchData` (lines 700–790) and the main content area where `No files or documents currently in system` or `showNotice` is handled.
2. When `!anySuccess` in `fetchData`:
   - Keep `setItems([])`, `clearCachedItems(currentUser)`, and `setCacheSyncLabel('Offline')`.
   - Set a clear `backendError` state (or call `showNotice('Cannot reach the backend server (port 8000 / ngrok). Please start Laravel & ngrok (start-all.bat) and click Sync.', 'error')`) AND render a visible, dismissible/retryable warning banner at the top of the main content area (using RN-Web `View`, `Text`, `TouchableOpacity` and `themeStyles.js` / existing inline style conventions) with a **Retry Sync** button (`() => fetchData(false)`) whenever `backendUnreachable` is true.
   - Clear `backendUnreachable` (`setBackendUnreachable(false)`) as soon as `anySuccess` is true in `fetchData`.
3. Do NOT touch `BACKEND/`, database, `.env*` files, or unrelated code.

## Restrictions
- Use React Native Web primitives (`View`, `Text`, `TouchableOpacity`), not raw HTML `<div>`/`<button>`.
- Preserve all existing functionality; no unrelated refactoring.

## Acceptance Criteria
- When `fetchData` fails to reach the backend (`!anySuccess`), a clear banner + notice explains that the backend server / tunnel is unreachable and offers a Retry button.
- When `fetchData` succeeds (`anySuccess`), the banner is hidden and records display normally.
- `npm run build` in `FRONTEND/` succeeds with exit code 0.
