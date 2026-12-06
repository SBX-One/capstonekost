# API Reference

> Reference for the Kosanmu frontend's logic layers (stores, services, router, composables, utilities, directives), derived from the source and its JSDoc. Last updated: 2026-12-07.

## Table of Contents

- [Overview](#overview)
- [Stores](#stores)
- [Services](#services)
- [Router](#router)
- [Composables](#composables)
- [Utilities](#utilities)
- [Directives](#directives)

## Overview

All HTTP goes through `apiClient` (`src/services/api.js`): base URL `VITE_API_URL` (default `http://localhost:8000/api`), timeout 10000ms, JSON headers, `Authorization: Bearer <token>` from `authStore`. A 401 triggers one shared `POST /refresh`; concurrent failures are queued and replayed; refresh failure calls `authStore.logout()`.

Endpoints are listed with each store below. Four composables call `apiClient` directly: `useAdminDashboard` (GET `/admin/dashboard`), `useTenantDashboard` (GET `/tenant/dashboard`), `useIsolatedTenantRooms` (GET `/tenant/rooms`), and `useRoomMeta` (GET `/rooms/meta`).

## Stores

Every store is a Pinia composition store (`defineStore(id, () => {...})`). Stores own the API calls for their domain (see the exceptions in the Overview), cancel the previous in-flight request before starting a new one (`AbortController`), cache list pages where noted, and expose `error` (message string) and, for mutating stores, `validationErrors` (field-to-message map). Data actions (everything except the `useAuthStore` actions) catch request errors, record them in `error`, and return `false`/`null` instead of throwing.

### `useAuthStore` (`auth`)

| Member | Kind | Description |
|--------|------|-------------|
| `user` | state | Current user object, persisted in `localStorage.user`. |
| `token` | state | Auth token, persisted in `localStorage.auth_token`. |
| `isAuthenticated` | getter | `true` when `token` is non-empty. |
| `userRole` | getter | `user.role`, default `'tenant'`. |
| `register(payload)` | action | POST `/register`; returns the response payload and does not log in. |
| `login(credentials)` | action | POST `/login`; stores token and user, returns the auth payload. |
| `refreshToken()` | action | POST `/refresh`; stores and returns the new token. Throws `Error` if the response has no token. |
| `logout()` | action | POST `/logout` (failures ignored), clears local auth, then `window.location.replace('/login')`. |

### `useRoomStore` (`room`) — admin rooms

State: `rooms` (getter, array from an internal `Map`), `isFetching`, `isFetchingDetail`, `isMutating`, `isExporting`, `error`, `validationErrors`, `totalCount`. List pages are cached (at most 50 entries) and the cache is cleared after any mutation.

| Action | Endpoint | Returns |
|--------|----------|---------|
| `fetchRooms(page, params)` | GET `/admin/rooms` (`page`, `per_page`, `search`, `status`, `room_type`, `floor`, `min_price`, `max_price`, `facilities`) | `Promise<void>` |
| `fetchRoomById(id)` | GET `/admin/rooms/:id` (cached rooms are returned without a request) | room or `null` |
| `fetchRoomDetail(id)` | GET `/admin/rooms/detail/:id` | `{ room, booking_record, complaint }`, `null` on error, `undefined` if aborted |
| `createRoom(formData)` | POST `/admin/rooms/create` (multipart) | `boolean` |
| `updateRoom(id, formData)` | POST `/admin/rooms/update/:id` (multipart) | `boolean` |
| `addFacility(data)` | POST `/admin/rooms/facilities/add` | `boolean` |
| `deleteRoom(ids)` | DELETE `/admin/rooms/delete` (body `{ id: number[] }`); optimistic with rollback | `boolean` |
| `exportRooms({ room_status, room_type, floors })` | GET `/admin/rooms/export` (blob) | `{ blob, filename }` or `null` |
| `clearError()`, `clearValidationErrors()` | — | `void` |

### `useBookingStore` (`booking`) — admin bookings

State: `bookings`, `isFetching`, `isMutating`, `isExporting`, `error`, `validationErrors`, `totalCount`.

| Action | Endpoint |
|--------|----------|
| `fetchBookings(page, params)` | GET `/admin/bookings` |
| `fetchBookingDetails(ids)` | GET `/admin/bookings/detail` |
| `approveBookings(ids)` | POST `/admin/rooms/bookings/approve` |
| `rejectBookings(ids, rejectReason)` | POST `/admin/rooms/bookings/reject` |
| `exportBookings(params)` | GET `/admin/bookings/export` (blob) → `{ blob, filename }` or `null` |
| `clearError()`, `clearValidationErrors()` | — |

### `useAdminPaymentStore` (`adminPayment`)

State: `payments`, `paymentDetails`, `recordableBookings`, `isFetching`, `isFetchingDetail`, `isFetchingBookings`, `isMutating`, `isExporting`, `error`, `validationErrors`, `totalCount`.

| Action | Endpoint |
|--------|----------|
| `fetchPayments(page, params)` | GET `/admin/payments` |
| `fetchPaymentDetails(ids)` | GET `/admin/payments/detail` |
| `fetchRecordableBookings(forceRefresh = false)` | GET `/admin/payments/record` (skipped when already loaded unless forced) |
| `createPaymentRecord(payload)` | POST `/admin/payments/record` |
| `exportPayments(params)` | GET `/admin/payments/export` (blob) |
| `clearError()`, `clearValidationErrors()` | — |

### `useAdminComplaintStore` (`adminComplaint`)

State: `issuesMap`, `issues`, `issueDetails`, `isFetching`, `isFetchingDetail`, `isMutating`, `error`, `validationErrors`, `totalCount`.

| Action | Endpoint |
|--------|----------|
| `fetchIssues(page, params)` | GET `/admin/issues` |
| `fetchIssueDetails(ids)` | GET `/admin/issues/detail` |
| `startHandlingIssue(data)` | POST `/admin/issues/handle` (multipart) |
| `resolveIssue(data)` | POST `/admin/issues/resolve` (multipart) |
| `clearError()`, `clearValidationErrors()` | — |

### `useTenantRoomStore` (`tenantRoom`)

State: `rooms`, `isFetching`, `isFetchingDetail`, `totalCount`, `error`.

| Action | Endpoint |
|--------|----------|
| `getRoomById(id)` | Reads the local map; no request. |
| `fetchTenantRooms(page = 1, params)` | GET `/tenant/rooms` |
| `fetchTenantRoomById(id)` | GET `/tenant/rooms/:id` |

### `useTenantBookingStore` (`tenantBooking`)

State: `recentBooking`, `historyBookings`, `isFetching`, `isMutating`, `error`, `totalCount`. `fetchBookings` splits the response into the latest booking and history and caches pages by page, limit, and search.

| Action | Endpoint |
|--------|----------|
| `fetchBookings(page, { limit, search })` | GET `/tenant/bookings` |
| `fetchBookingDetails(ids)` | GET `/tenant/rooms/book/detail` |
| `submitBooking(roomId, { move_in, move_out, rental_duration, name, email, phone })` | POST `/tenant/rooms/book/:roomId` |
| `cancelBooking(id, cancelReason)` | POST `/tenant/rooms/book/cancel/:id` |
| `clearError()` | — |

### `useTenantPaymentStore` (`tenantPayment`)

State: `payments`, `currentPayments`, `paymentDetails`, `isFetching`, `isFetchingCurrent`, `isFetchingDetail`, `isMutating`, `error`, `validationErrors`, `totalCount`.

| Action | Endpoint |
|--------|----------|
| `fetchPayments(page, params)` | GET `/tenant/payments` |
| `fetchCurrentPayment(id, forceRefresh = false)` | GET `/tenant/payments/current/:id` |
| `fetchPaymentDetails(ids)` | GET `/tenant/payments/detail` |
| `confirmPaymentPlan(billingId, plan, currentBookingId = null)` | PATCH `/tenant/payments/confirm` |
| `clearError()`, `clearValidationErrors()` | — |

### `useTenantComplaintStore` (`tenantComplaint`)

State: `issuesMap`, `issues`, `issueDetails`, `activeRooms`, `isFetching`, `isFetchingDetail`, `isFetchingFormRooms`, `isMutating`, `error`, `validationErrors`, `totalCount`.

| Action | Endpoint |
|--------|----------|
| `fetchIssues(page, params)` | GET `/tenant/issues` |
| `fetchIssueDetails(ids)` | GET `/tenant/issues/detail` |
| `fetchActiveRooms(forceRefresh = false)` | GET `/tenant/issues/form`; returns the list |
| `createIssue(data)` | POST `/tenant/issues` (multipart) |
| `clearError()`, `clearValidationErrors()` | — |

### Store helpers (`src/stores/helpers.js`)

| Function | Purpose |
|----------|---------|
| `getValidNumericId(id)` | Positive integer or `null`. |
| `getValidNumericIds(ids)` | Array of the valid positive integers from one or many ids. |
| `cloneRaw(value)` | `structuredClone` of the un-proxied value; falls back to the raw value. |
| `extractValidationErrors(err)` | Field errors from an Axios error (`errors`, `error`, or `fields`). |
| `parseBlobJsonError(blob, fallbackMessage)` | `{ message, fields }` from a JSON error delivered as a Blob. |
| `parseExportError(err, fallbackMessage)` | `{ message, fields }` for export failures, Blob or JSON. |
| `extractFilenameFromHeader(header, fallback)` | Filename from `Content-Disposition`. |
| `normalizeExportStatus(raw, allowed, aliases)` | Normalized status or `undefined` (`'all'` and unknown values are dropped). |
| `unwrapList(data)` | `data.data` or the array itself, else `[]`. |
| `unwrapSingleItem(data)` | `data.data` (or the body); first element if an array. |
| `evictOldestCacheEntry(cache, maxSize = 50)` | Remove the oldest entry when full; returns whether one was removed. |

Export actions resolve `{ blob, filename }`; pass these to `downloadBlob` (`src/utils/downloadUtils.js`).

## Services

`src/services/api.js` exports the default `apiClient`, an Axios instance with `baseURL = VITE_API_URL || 'http://localhost:8000/api'`, a 10 s timeout, and JSON headers (including `ngrok-skip-browser-warning`).

- **Request interceptor**: adds `Authorization: Bearer <token>`.
- **Response interceptor**: on a 401 (except for `/login`, `/register`, `/refresh`, and already-retried requests) calls `authStore.refreshToken()` once. Concurrent 401s are queued and replayed with the new token. If refresh fails, the queue is rejected and `authStore.logout()` runs.

## Router

`src/router/index.js` exports the default `router` (history mode). Route parameters for ids use `:id(\d+)`. Meta keys: `title`, `description`, `requiresAuth`, `role`, `guestOnly`, `robots`, `showSearchInNavbar`, `showSearchInHeader`.

| Layout | Routes (name → path) |
|--------|----------------------|
| `PublicLayout` | `landing` `/`, `public-rooms` `/rooms`, `tenant-room-detail` `/rooms/:id` |
| `AuthLayout` (guest only) | `login` `/login`, `register` `/register` |
| `AdminLayout` (`/admin`, role `admin`) | `admin-dashboard`, `admin-rooms`, `admin-room-add` (`rooms/add`), `admin-room-edit` (`rooms/edit/:id`), `admin-bookings`, `admin-payments`, `admin-payment-record` (`payments/record`), `admin-complaints` |
| `TenantLayout` (`/tenant`, role `tenant`) | `tenant-dashboard`, `tenant-booking-request` (`booking/:id`), `tenant-bookings` (`booking`), `tenant-payments`, `tenant-payment-current` (`payments/current/:id`), `tenant-complaints`, `tenant-complaint-create` (`complaints/create`) |
| Fallback | `/:pathMatch(.*)*` redirects to `landing` |

Guards: `beforeEach` redirects unauthenticated users to `login?redirect=<fullPath>`, authenticated users away from guest-only routes, and users with the wrong role to their dashboard. `afterEach` resets `<main>` scroll, refreshes AOS, and calls `setPageMeta`. `scrollBehavior` restores saved positions, smooth-scrolls to hashes, ignores same-path navigation, and otherwise jumps to the top.

## Composables

### Store facades and data loaders

| Composable | Returns |
|------------|---------|
| `useRoom()` | `rooms`, `isFetching`, `isFetchingDetail`, `isMutating`, `isExporting`, `error`, `validationErrors`, `totalCount`, the `useRoomStore` actions (`exportRooms` sanitizes its filters first), `navigateToCreate()`, `navigateToEdit(id)` |
| `useTenantRoom()` | `rooms`, `isFetching`, `isFetchingDetail`, `totalCount`, `error`, `getRoomById`, `fetchTenantRooms`, `fetchTenantRoomById`, `navigateToDetail(id)` |
| `useAdminBooking()` | Booking store state and actions; `exportBookings` sanitizes its filters first |
| `useTenantBooking()` | Tenant booking store state and actions, `navigateToRoomDetail(roomId)` |
| `useAdminPayment()` | `formattedPayments`, `bookingDropdownOptions`, loading flags, `error`, `validationErrors`, `totalCount`, `paymentMethodOptions`, `getPaymentDetailById(id)`, `getRecordableBookingById(id)`, `submitPaymentRecord(form)`, `downloadPaymentsCsv(filters)`, fetch and clear actions |
| `useTenantPayment()` | `formattedPayments`, `filterTabs`, `getCurrentPaymentById(id)`, `getPaymentDetailById(id)`, loading flags, `error`, `validationErrors`, `totalCount`, fetch actions, `confirmPaymentPlan`, clear actions |
| `useAdminComplaint()` | `formattedIssues`, `filterTabs`, `getIssueDetailById(id)`, loading flags, `error`, `validationErrors`, `totalCount`, the store actions |
| `useTenantComplaint()` | `formattedIssues`, `activeRoomOptions`, `filterTabs`, `getIssueDetailById(id)`, loading flags (including `isFetchingFormRooms`), `error`, `validationErrors`, `totalCount`, the store actions |
| `useAdminDashboard()` | `dashboardData`, `isLoading`, `error`, `fetchDashboardData()` — GET `/admin/dashboard`, abortable, numeric values sanitized |
| `useTenantDashboard()` | Same shape — GET `/tenant/dashboard` |
| `useIsolatedTenantRooms()` | `localRooms`, `isLocalFetching`, `fetchIsolatedRooms({ limit, room_type })`, `abortIsolatedFetch()` — GET `/tenant/rooms` into local state |
| `useRoomMeta()` | `roomTypes`, `floors`, `priceRanges`, `facilities`, `statuses`, `bookingStatuses`, `cancelReasons`, `rejectReasons`, `isMetaFetching`, `fetchRoomMeta(forceRefresh = false)` — GET `/rooms/meta`, loaded once and shared |

### UI and state logic

| Signature | Description |
|-----------|-------------|
| `usePagination(defaultPerPage = 10, onPageChangeCallback)` | Returns `{ currentPage (writable), perPage, setPage(page, totalCount = 0), resetPage() }`. Syncs `?page=`; each change scrolls to top (smooth, then an instant snap after render) and calls the callback. |
| `useRoomFilter(onParamsChange)` | Returns `search`, `roomType`, `floor`, `minPrice`, `maxPrice`, `status`, `facilities` refs, `resetFilters()`, `getCleanParams()`. URL-synced with a 400 ms debounce. |
| `useBookingFilter(onParamsChange)` | Returns `search`, `status` refs and `getCleanParams()`. URL-synced. |
| `useBookingDisplay(selectedBookings, isBulk)` | Returns `singleBooking`, `totalAmount`, `getPrimaryImage(item)`, `displayRoomType`, `displayRoomName`, `displayFloor`, `displayTenantName`, `displayMoveIn`, `displayMoveOut`, `displayDuration`, `displayAmenities`, `handleImageError(event)`. |
| `usePaymentCountdown(deadlineSource)` | Returns `isExpired`, `isApproaching` (under 2 h), `formattedRemainingTime` (`HH:mm:ss`), `formattedDeadline`. |
| `useImageCompressor()` | Returns `isCompressing`, `compressError`, `compressToWebP(file, maxOutputMB = 2)` → `File` or `null`. |
| `useAosRefresh(source)` | Calls `AOS.refresh()` after `source` changes. |
| `useConfirmDialog()` | Returns `{ state, confirmNavigation(options), respond(value) }` for the shared dialog. A second request while open, or within 300 ms of a dismissal, resolves `false`. |
| `useUnsavedChangesGuard(isDirtyRef, { isSubmitting, blockWhile, dialog })` | Registers `onBeforeRouteLeave` and a `beforeunload` listener while the form is dirty and not submitting. |

### Validation

`useValidation(rules)` returns `{ errors, validateField(field, value), validateAll(formData), isValid, setFieldError(field, message), setErrors(map), clearErrors() }`. The form-specific composables below build `rules` from `@/utils/validators`:

| Composable | Form |
|------------|------|
| `useLoginValidation()`, `useRegisterValidation()` | Auth forms |
| `useRoomValidation(isEdit = false)`, `useFacilityValidation()` | Room and facility forms |
| `useBookingValidation(formData)`, `useActionBookingValidation(role, formData)` | Tenant booking form; admin approve/reject reason |
| `useAdminComplaintValidation(mode = 'handle')`, `useTenantComplaintValidation()` | Issue forms |
| `useRecordPaymentValidation(formData, options = {})` | Record-payment form |
| `useExportBookingValidation(formData)`, `useExportPaymentValidation(formData)`, `useExportRoomValidation()` | Export dialogs; each module also exports a `*_EXPORT_STATUS_OPTIONS` constant |

## Utilities

### `formatters.js`

| Function | Behavior |
|----------|----------|
| `parseApiDate(input)` | Day.js object (zero-pads `YYYY-M-D`); invalid for empty input. |
| `formatRupiah(amount)` / `formatRupiahDigits(amount)` | Rupiah string with / without the `Rp` prefix. |
| `formatRoomTypeName(name, fallback = 'Standard Room')` | Appends `Room` unless already present. |
| `formatDate(input, format = 'D MMM YYYY')`, `formatDateTime(input, format = 'D MMM YYYY, HH:mm')`, `formatDateRange(start, end, format)` | `'-'` for missing or invalid input. |
| `formatPaymentPlan(plan)` | `'Monthly Payment'`, `'Full Payment'`, `'Not Selected'` for empty input; other values pass through. |
| `formatDuration(months)` | `12 → '1 Year'`, `6 → '6 Months'`. |
| `buildWhatsAppUrl(phone, message = '')` | `https://wa.me/<number>[?text=…]`, or `''` for unusable numbers. |
| `WHATSAPP_CONTACT_NUMBER` | Default contact number constant. |

### `validators.js`

Every validator returns `{ valid, message }`. Basic: `required`, `isValidEmail`, `minLength`, `maxLength`, `isValidPhone`, `isNumeric`, `minValue`, `isPositiveInteger` (alias `optionalPositiveInteger`). Dates: `isValidDate`, `minDateToday`, `isAfterDate`, `isStrictIsoDate`, `createDateRangeRules(formData, { startField, endField })`. Composite: `validate(value, validators)` (first failure wins), `oneOf(allowed, message, { optionalAll })`, `createAmountRangeValidator(getMax, { min, fieldName, format, maxLabel })`, `validateFileArray(files, maxFiles = 4, maxSizeMB = 2, fieldName, minSizeKB = 0)` (WebP only).

### `sanitizers.js`

`sanitizeNumber(value, default = 0)` and `sanitizeText(text)` (trim, strip tags, HTML-escape), plus payload sanitizers applied by composables before store calls: `sanitizeAuthPayload`, `sanitizeRoomPayload`, `sanitizeFacilityPayload`, `sanitizeRecordPaymentPayload`, `sanitizeExportPaymentParams`, `sanitizeExportBookingParams`, `sanitizeExportRoomParams`, `sanitizeCreateIssuePayload`, `sanitizeStartHandlingIssuePayload`, `sanitizeResolveIssuePayload`. Each returns `{}` for non-object input.

### Other helpers

| Module | Exports |
|--------|---------|
| `imageUtils.js` | `ROOM_FALLBACK_IMAGE`, `getImageUrl(path)`, `normalizeImages(rawImages)` |
| `scroll.js` | `getScrollRoot()`, `scrollToTop({ smooth })`, `ensureScrolledToTop()` |
| `seo.js` | `setPageMeta({ title, description, robots })` |
| `mapUtils.js` | `immutableSet(map, key, value)` |
| `downloadUtils.js` | `downloadBlob(blob, fallbackFilename = 'download.csv')` |
| `floatingPosition.js` | `computeFloatingStyle(triggerRect, contentHeight, options)` |

## Directives

`v-reveal` (`src/directives/vReveal.js`, registered globally in `src/main.js`) fades an element in and slides it up 16 px when it scrolls into view. The binding value is a delay in milliseconds or `{ delay }`. It does nothing when the user prefers reduced motion or `IntersectionObserver` is unavailable.
