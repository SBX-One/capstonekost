# Architecture Overview

> Kosanmu frontend structure. Last updated: 2026-12-07.

## Table of Contents

- [System Context](#system-context)
- [Module Structure](#module-structure)
- [Data Flow](#data-flow)
- [Technology Stack](#technology-stack)
- [Directory Structure](#directory-structure)
- [Design Decisions](#design-decisions)

## System Context

```mermaid
graph TB
    Visitor[Visitor] --> SPA
    Tenant[Tenant] --> SPA
    Admin[Admin] --> SPA
    SPA[Kosanmu Vue SPA] -->|Axios, Bearer token| API[(Backend REST API VITE_API_URL)]
    SPA -->|Manrope CSS| Fonts[Google Fonts]
    SPA -->|storage/ paths| Storage[Backend storage images]
```

## Module Structure

```mermaid
graph LR
    main[main.js] --> router
    main --> pinia
    main --> vReveal[directives/vReveal]
    router --> authStore
    router --> seo[utils/seo]
    views --> composables
    views --> components
    composables --> stores
    composables --> utils
    stores --> api[services/api]
    stores --> helpers[stores/helpers]
    api --> authStore
```

| Module | Responsibility |
|--------|---------------|
| `main.js` | Creates app, installs Pinia and router, registers `v-reveal`, inits AOS (550ms, once, disabled under reduced motion), redirects to `/login` on bfcache restore without token |
| `App.vue` | `<RouterView />` plus global `ConfirmDialog` |
| `router/index.js` | Lazy routes under `PublicLayout`, `AuthLayout`, `AdminLayout`, `TenantLayout`; guards; scroll; SEO meta |
| `stores/*` | API calls, cancellation, caching, normalization, loading and error state |
| `composables/*` | Feature orchestration, filters, validation, pagination, dialogs |
| `utils/*` | Pure helpers (formatters, validators, sanitizers, images, scroll, seo) |

## Data Flow

```mermaid
sequenceDiagram
    participant V as View
    participant C as Composable
    participant S as Store
    participant A as apiClient
    participant B as Backend
    V->>C: user action (filters, form)
    C->>C: validate + sanitize
    C->>S: store action
    S->>S: abort previous request, check cache
    S->>A: request with AbortSignal
    A->>B: HTTP (Bearer token)
    B-->>A: response
    A-->>S: data
    S-->>C: refs (list, isFetching, error)
    C-->>V: reactive state
```

### Token refresh

```mermaid
sequenceDiagram
    participant S as Store
    participant A as apiClient
    participant Auth as authStore
    participant B as Backend
    S->>A: request
    A->>B: request
    B-->>A: 401
    A->>Auth: refreshToken() (one in flight, others queued)
    Auth->>B: POST /refresh
    B-->>Auth: new token
    A->>B: replay request
    Note over A,Auth: refresh failure rejects queue and calls logout()
```

### Route guard

`beforeEach`: `requiresAuth` and unauthenticated → `login?redirect=`; `guestOnly` and authenticated → role home; wrong `meta.role` → role home (or `landing`). `afterEach`: reset `<main>` scroll, `AOS.refresh()`, `setPageMeta`.

### Pagination and scroll

`usePagination` mirrors `?page=` to state, calls `scrollToTop()` then the fetch callback, then `ensureScrolledToTop()` after `nextTick` to undo mid-flight scroll clamping. `utils/scroll.js` targets `<main>` when it is the scroll container (App Shell), otherwise the document.

### Unsaved changes

`useUnsavedChangesGuard(isDirtyRef, { isSubmitting, blockWhile, dialog })` uses `onBeforeRouteLeave` plus `beforeunload`. Confirmation goes through the singleton in `useConfirmDialog`, rendered by `ConfirmDialog.vue` in `App.vue`.

## Technology Stack

| Layer | Technology | Version |
|-------|-----------|---------|
| Framework | Vue 3 (`<script setup>`) | ^3.5.13 |
| State | Pinia (composition stores) | ^3.0.2 |
| Routing | Vue Router | ^4.5.0 |
| Styling | Tailwind CSS v4 (`@theme`, `@utility` in `main.css`) | ^4.1.7 |
| HTTP | Axios | ^1.9.0 |
| Utilities | `@vueuse/core`, `@vueuse/router`, lodash, Day.js | see `package.json` |
| Animation | AOS, `v-reveal` | aos ^2.3.4 |
| Images | `browser-image-compression` (WebP) | ^2.0.2 |
| Build | Vite 6, `@vitejs/plugin-vue` | ^6.3.5 |

Build notes (`vite.config.js`): manual chunks `vendor-vue`, `vendor-icons`, `vendor-utils`; API `preconnect` and hero image preload injected at build; preview server sets security headers on port 4173.

## Directory Structure

```
src/
  assets/styles/main.css   Tailwind v4 entry, tokens, typography utilities
  assets/images/           auth, branding, landing, avatars
  components/common/       Base/App primitives, badges, EmptyState, ConfirmDialog
  components/layouts/      Admin/Tenant/Public/Auth layouts, headers, sidebar, footer
  components/{rooms,booking,payment,complaints,dashboard,landing,auth}/
  composables/             feature logic and validation
  directives/vReveal.js    scroll reveal
  router/index.js          routes and guards
  services/api.js          Axios client
  stores/                  admin*/tenant*/room/booking/auth stores + helpers.js
  utils/                   formatters, validators, sanitizers, imageUtils, mapUtils, scroll, seo, downloadUtils, floatingPosition
  views/                   admin/, auth/, tenant/, public views
```

## Design Decisions

- **Stores own the API layer**: single place for `AbortController`, caching (max 50 list pages, cleared on mutation), response unwrapping. Exceptions found in code: `useAdminDashboard`, `useTenantDashboard`, `useIsolatedTenantRooms`, `useRoomMeta` call `apiClient` directly from composables.
- **Immutable Map updates** (`immutableSet`) so Vue detects changes in `Map`-backed collections.
- **Optimistic delete** in `roomStore.deleteRoom` with rollback on failure.
- **Token-based design system**: colors, typography, spacing, radius, and breakpoints are Tailwind v4 tokens in `src/assets/styles/main.css`.
- **Composable-level sanitizing**: payloads pass through `utils/sanitizers.js` before reaching stores.
