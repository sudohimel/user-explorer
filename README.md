# User Explorer (Nuxt 3)

A production-grade user exploration module built with Nuxt 3 (Vue 3 Composition API).

## 🚀 Setup & Execution

### Prerequisites
- Node.js 18+
- npm

### Installation
```bash
npm install
```

### Running Locally
```bash
npm run dev
```
Open `http://localhost:3000` in your browser.

### Testing
```bash
npm run test       # Run Vitest unit tests
npm run test:e2e   # Run Playwright end-to-end tests
```

---

## 🏗️ Architecture Decisions

### 1. State Management (Pinia & Composables)
While Pinia is used for caching fetched user data and exposing filtered/sorted arrays globally, the complex logic (search debouncing, URL syncing, history management, selection logic) is extracted into highly focused **Composables** (`useApi`, `useSelection`, `useUrlState`). This enforces maximum reusability and decoupling of business logic from UI components.

### 2. Authentication System
A mock server backend serves real JWT tokens inside **HTTP-only Cookies**. 
- SSR Safe: The token is inaccessible to client JavaScript (preventing XSS).
- Hydration: The server reads the cookie and provides standard auth state to Pinia seamlessly on first load.

### 3. API Layer & Deduplication
To handle strict mode or spam-clicking, `useApi.ts` implements request **deduplication** and an `AbortController`. If 5 components request the exact same URL concurrently, only 1 network request flies.

### 4. Cache & Offline Strategy
- **Stale-While-Revalidate**: Data from the API wrapper (`useApi.ts`) is returned instantly from memory if available, while firing a background refresh.
- **Offline Support**: `useOfflineCache.ts` leverages `localStorage` to catch and serve the last known good dataset when `navigator.onLine` confirms the connection has dropped.

### 5. Multi-Tab Sync
Leveraging the native `BroadcastChannel` API allows multiple active tabs in the application to synchronize immediately. Logging out in Tab A automatically propagates and forces Tab B to drop to the login screen without external requests.

---

## ⚡ Performance Trade-offs

### 1. Virtualization vs Native DOM
Rendering a 1000-row table freezes the browser. We utilized `vue-virtual-scroller` to recycle DOM nodes on the grid. 
*Trade-off*: Search functionality on the page cannot rely on the browser's native `CMD+F` to highlight text inside unloaded rows. Custom search handles this instead.

### 2. Debounced URL Syncing
Synchronizing Vue state to the URL bar (`useUrlState.ts`) is essential for bookmarkability. However, updating history via Vue Router on every keystroke causes memory leaks and performance hitching.
*Trade-off*: A rigid 300ms debounce ensures rapid typers only commit to browser history once they stop typing.

---

## 🎯 "Select All" Logic Pattern

Handling datasets where thousands of rows exist across numerous loaded/unloaded pages renders a simplistic `Set<string>` completely broken—we cannot track IDs we haven't fetched from the server yet.

**The Solution:** The `isAllSelected + excludedIds` Pattern.

1. **When Checkbox Checked**: `isAllSelected = true`, and `excludedIds` is emptied.
2. **When Individual Item Deselected**: The unselected item's ID is pushed to `excludedIds`.
3. Logical count becomes: `Total Server Count - excludedIds.length`.

This logic resides in `useSelection.ts` and gracefully flips polarity: when the user clears mass selections or operates on a small number of rows, it behaves securely as a standard additive `selectedIds` set.

## 📄 License
MIT
