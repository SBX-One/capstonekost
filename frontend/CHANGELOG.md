# Changelog

All notable changes to this project are documented here, following [Keep a Changelog](https://keepachangelog.com/en/1.1.0/). `package.json` version is `0.1.0`; no releases are tagged, so all history sits under Unreleased. Entries are drawn from `git log`.

## [Unreleased]

### Added
- README, `docs/architecture.md`, `docs/api-reference.md`, and JSDoc across router, stores, services, composables, utils, and directives (2026-12-07).
- AOS and `v-reveal` animations, App Shell `h-dvh` layout, route scroll reset (2026-12-07).
- Centered `ConfirmDialog` with back-button guard (`useUnsavedChangesGuard`) replacing native confirm (2026-12-07).
- Header search clear button (2026-12-07).
- Tenant complaint card in the admin room drawer with deep link to complaint detail (2026-12-06).
- Room detail drawer, `fetchRoomDetail` with request cancellation and `isFetchingDetail` (2026-12-05).
- Seven-breakpoint responsive overhaul, mobile-first layout, off-canvas sidebar (2026-12-06).
- Standardized loading skeletons and `EmptyState` across views (2026-12-06).
- `ROOM_FALLBACK_IMAGE` and `normalizeImages` (2026-12-05).

### Changed
- Pagination scroll-to-top centralized in `usePagination` and `utils/scroll.js` (2026-12-07).
- Room type formatting standardized via `formatRoomTypeName` (2026-12-06).
- Sidebar animations modernized; mobile drawer scroll lock (2026-12-06).
- Stores and utils refactored: shared helpers, hardened sanitizers/validators, detail `AbortController`s (2026-12-06).
- Common components extracted; router decoupled from views; design tokens standardized (2026-12-06).
- Lighthouse work: WebP assets, hero preload, non-blocking fonts, GPU-composited transitions (2026-12-06).

### Removed
- Legacy json-server mock files and unused daisyui (2026-12-06).

### Fixed
- Drawer complaints, search empty states (2026-12-07).
- Dashboard booking row alignment, dayjs crash, broken route paths, aria-label mismatches (2026-12-06).
- Complaint form always appends `room_id` (2026-12-03).
- "My bookings" menu points to `tenant-bookings` (2026-11-25); admin payment list filters fully paid bookings (2026-11-25).
