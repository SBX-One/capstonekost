# Kosanmu Frontend

> Vue 3 single-page app for Kosanmu, a boarding-house (kost) management platform with public browsing, tenant, and admin areas.

## Table of Contents

- [Features](#features)
- [Setup Guide](#setup-guide)
- [Deployment Guide](#deployment-guide)
- [Architecture](#architecture)
- [API Reference](#api-reference)
- [Development](#development)
- [Contributing](#contributing)

## Features

- **Public**: landing page, room browsing with filters, room detail (`/`, `/rooms`, `/rooms/:id`).
- **Auth**: login and register (`/login`, `/register`), guest-only guard, token refresh on 401.
- **Admin** (`/admin/*`): dashboard, room CRUD, bookings approve/reject, payments and manual payment records, issue handling, CSV exports.
- **Tenant** (`/tenant/*`): dashboard, booking request and history, payment plans and countdown, issue reporting.
- **UX**: App Shell (`h-dvh`) layout, AOS and `v-reveal` animations, URL-synced pagination and filters, `ConfirmDialog` plus unsaved-changes guard, per-route SEO meta.

## Setup Guide

### Prerequisites

| Tool | Version | Notes |
|------|---------|-------|
| Node.js | 20 LTS or newer (Vite 6 requires 18+) | <https://nodejs.org> |
| pnpm | 10.28.0 (pinned in `package.json` as `packageManager`) | Enable with `corepack enable`, or `npm install -g pnpm` |
| Backend API | Running and reachable | A REST API exposing the `/api` endpoints listed in [docs/api-reference.md](docs/api-reference.md), by default at `http://localhost:8000/api` |

### 1. Clone the repository

```bash
git clone https://github.com/SBX-One/capstonekost.git
cd capstonekost/frontend
```

The frontend lives in the `frontend/` directory of the repository.

### 2. Install dependencies

```bash
pnpm install
```

### 3. Configure environment variables

Create a `.env` file in the `frontend/` directory (Vite also reads `.env.development` and `.env.production` for the matching mode). Only variables prefixed with `VITE_` are exposed to the browser.

```bash
# frontend/.env
VITE_API_URL=http://localhost:8000/api
VITE_APP_NAME=Kosanmu
```

| Variable | Default | Used for |
|----------|---------|----------|
| `VITE_API_URL` | `http://localhost:8000/api` | Base URL of the backend API (`src/services/api.js`). Image URLs are derived from it by removing `/api` and appending `/storage/<path>` (`src/utils/imageUtils.js`). At build time it also produces a `<link rel="preconnect">` to the API origin. |
| `VITE_APP_NAME` | `Kost Management` | Suffix of the browser tab title, for example `Browse Rooms — Kosanmu` (`src/router/index.js`). |

Both variables are optional for local development when the backend runs on `localhost:8000`. `.env` files are git-ignored; do not commit secrets.

### 4. Run the development server

```bash
pnpm dev
```

Vite serves the app at <http://localhost:5173> with hot module replacement and the Vue DevTools plugin. The backend must allow this origin through CORS.

### Available scripts

| Command | Description |
|---------|-------------|
| `pnpm dev` | Start the Vite dev server |
| `pnpm build` | Create a production build in `dist/` |
| `pnpm preview` | Serve `dist/` locally on port 4173 for a final check |
| `npx eslint .` | Lint the project |
| `npx oxlint` | Run Oxlint |

### Troubleshooting

- **Requests fail with CORS errors**: allow the dev origin (`http://localhost:5173`) on the backend.
- **Requests go to the wrong host**: restart `pnpm dev` after editing `.env`; Vite reads it at startup.
- **Images do not load**: confirm `VITE_API_URL` ends with `/api` and the backend serves `/storage/...` on the same host.

## Deployment Guide

The app is a static single-page application. Deployment means building it once per environment and serving the `dist/` directory with a fallback to `index.html`.

### 1. Set production environment variables

`VITE_*` values are embedded at build time, so set them in the build environment (CI, hosting dashboard, or a `.env.production` file) before building. Changing them requires a rebuild.

```bash
VITE_API_URL=https://api.example.com/api
VITE_APP_NAME=Kosanmu
```

The backend must allow your production origin through CORS and serve uploaded images under `<API host>/storage/`.

### 2. Build

```bash
pnpm install --frozen-lockfile
pnpm build
```

The output in `dist/` contains `index.html`, hashed assets under `assets/`, and everything from `public/` (`favicon.svg`, `robots.txt`). Hashed assets can be cached for a long time; `index.html` should not be.

### 3. Preview the build locally (optional)

```bash
pnpm preview
```

This serves `dist/` at <http://localhost:4173> with basic security headers (`X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy`, `Cross-Origin-Opener-Policy`).

### 4. Serve `dist/` with history-mode fallback

The router uses HTML5 history mode (`createWebHistory`), so paths such as `/admin/rooms` or `/rooms/12` exist only in the client. The server must return `index.html` for any path that is not a real file; otherwise a refresh or a shared link returns 404.

**Nginx**

```nginx
server {
    listen 80;
    server_name example.com;
    root /var/www/kosanmu/dist;
    index index.html;

    location /assets/ {
        expires 1y;
        add_header Cache-Control "public, immutable";
        try_files $uri =404;
    }

    location = /index.html {
        add_header Cache-Control "no-cache";
    }

    location / {
        try_files $uri $uri/ /index.html;
    }

    add_header X-Content-Type-Options nosniff;
    add_header X-Frame-Options SAMEORIGIN;
    add_header Referrer-Policy strict-origin-when-cross-origin;
}
```

Reload with `sudo nginx -t && sudo systemctl reload nginx`. Terminate TLS in front of this block (for example with Certbot) for production.

**Vercel**: set the project root to `frontend/`, build command `pnpm build`, output directory `dist`, and add `vercel.json`:

```json
{
  "rewrites": [{ "source": "/(.*)", "destination": "/index.html" }]
}
```

Vercel serves existing files (such as `/assets/*`) before applying the rewrite.

**Netlify**: base directory `frontend`, build command `pnpm build`, publish directory `dist`, and add `public/_redirects` (copied into `dist/` by the build):

```
/*    /index.html   200
```

Or use `netlify.toml`:

```toml
[build]
  base = "frontend"
  command = "pnpm build"
  publish = "dist"

[[redirects]]
  from = "/*"
  to = "/index.html"
  status = 200
```

**Other static hosts**: configure the equivalent "rewrite all unknown paths to `/index.html` with status 200" rule.

### 5. Verify the deployment

1. Open the site and confirm the landing page loads without console errors.
2. Open `/rooms` directly, and refresh `/login`: both must render the app, not a 404.
3. Sign in and check that API calls go to your production `VITE_API_URL` (browser network tab).
4. Open an `/admin/*` URL while signed out; you should be redirected to `/login`.

## Architecture

```mermaid
graph TD
    View[Views] --> Composable[Composables]
    View --> Store[Pinia stores]
    Composable --> Store
    Store --> Api[services/api.js apiClient]
    Api --> Backend[(Backend REST API)]
    View --> Components[Components]
    Router[Router + guards] --> View
```

Views orchestrate, composables hold feature logic and validation, Pinia composition stores own API calls, caching, and `AbortController`s. See [docs/architecture.md](docs/architecture.md).

## API Reference

Inline JSDoc covers `src/router`, `src/stores`, `src/services`, `src/composables`, `src/utils`, `src/directives`. Summary and endpoint table: [docs/api-reference.md](docs/api-reference.md).

## Development

Scripts are listed in the [Setup Guide](#available-scripts). Source layout:

```
src/
  assets/       styles (Tailwind v4 tokens) and images
  components/   common, layouts, rooms, booking, payment, complaints, dashboard, landing, auth
  composables/  use<Domain>.js and use<Domain>Validation.js
  directives/   vReveal.js
  router/       route table and guards
  services/     api.js (Axios client)
  stores/       Pinia composition stores
  utils/        pure helpers
  views/        admin/, auth/, tenant/, public pages
```

No test runner is configured.

## Contributing

Conventions used in this codebase:

- Vue 3 Composition API with `<script setup>` only; Pinia composition stores; lazy-loaded routes.
- Styling with Tailwind CSS v4 design tokens defined in `src/assets/styles/main.css`: typography utilities (`text-h1`…`text-label-badge`), semantic colors, spacing scale, and the custom breakpoints `mobile-sm:` through `desktop-lg:` (default `sm:`/`md:`/`lg:` variants are disabled).
- Reuse shared components in `src/components/common/` (`BaseButton`, `AppModal`, `AppDrawer`, `AppPagination`, and others).
- Presentational components do not use the router; they emit events to their view.
- API calls, request cancellation, and response normalization belong in the Pinia stores.
- Dates, currency, and WhatsApp links go through `src/utils/formatters.js`; images through `src/utils/imageUtils.js`.

Run `npx eslint .` and `pnpm build` before opening a pull request.
