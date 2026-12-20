# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

@AGENTS.md

## Commands

- `npm run dev` — dev server on `0.0.0.0:3000` (bound to all interfaces so phones/other LAN devices can reach it)
- `npm run build` — production build (also the main type check; there is no separate `tsc` script)
- `npm run lint` — ESLint 9 flat config (`eslint-config-next` core-web-vitals + typescript)

There is no test framework configured.

## Stack

Next.js 16.4 (App Router) · React 19 · TypeScript (strict) · Tailwind CSS v4 · `react-icons`. Per AGENTS.md, check `node_modules/next/dist/docs/` before using Next APIs — this version differs from older training data.

## Architecture

This is a frontend-only meal menu app ("Muse"). All data comes from an external **Spring Boot REST API**; there is no backend code or database in this repo.

- **API layer** — `src/utils/api.ts` exports `fetchClient<T>(endpoint)`, which prefixes `NEXT_PUBLIC_API_URL` (from `.env.local`, falling back to a hard-coded LAN address), sets JSON headers, and surfaces the Spring error `message` on non-2xx responses.
- **Responses are Spring-paged and wrapped**: `{ data: { content, totalPages, totalElements, number, size }, timestamp }` — see `SpringPageReponse<T>` in `src/types/Category.ts`. Services unwrap `response.data.content`.
- **Data flow (server-first, Cache Components enabled)**: `cacheComponents: true` in `next.config.ts`. Reads live in `src/features/<feature>/server/queries.ts` (`import 'server-only'`, `'use cache'` + `cacheLife` + `cacheTag`); mutations/invalidation are Server Actions in `server/actions.ts` (`'use server'`, `updateTag`). `cacheComponents` + `partialPrefetching` are on. Async Server Components call the queries inside `<Suspense>`; client components (`'use client'`) only hold interactivity and receive data as props (e.g. `MealItem` → `MealSheet`, `MealsMenu` → `CategoryIndex`). `fetchClient` is server-only — never fetch the API from the browser.
- **Caching & freshness** (same criteria as the sibling `teacher-app`: never require a browser reload to see new data). API data can change outside the app, so queries use the custom `cacheLife('menu')` profile from `next.config.ts` (`stale`/`revalidate` 30 s, `expire` 1 h — stale-while-revalidate), never long presets like `'hours'`. `RefreshOnFocus` (mounted in the root layout) calls `router.refresh()` on tab focus/visibility and `online`, throttled to 30 s. Every write must `updateTag` the affected tag (`CATEGORIES_TAG`); the admin "Atualizar dados" button expires it manually. `fetchClient` uses `cache: 'no-store'` so the HTTP fetch cache never overrides `'use cache'`. Don't add module-level TTL caches. Unlike `teacher-app`, there's no `instant = false` + `connection()` in the root layout (that exists there only for a per-request CSP nonce) and no TanStack Query (its data is token-scoped; the menu is public, so server `'use cache'` is safe). Profiles with `stale` < 5 min are excluded from the App Shell, so cached reads must stay inside `<Suspense>`.
- **Build needs the API reachable**: cached queries run during prerender, so `next build` fails if the backend is down. Non-deterministic values (`new Date()`) in Server Components must be inside a `'use cache'` scope or after `connection()`.
- **Auth** (`src/features/auth/server/`): the menu is public; only `/admin` needs a Keycloak login (realm `meal`, client `meal-web`, Authorization Code + PKCE) with the realm role `ADMIN`. Route handlers `/auth/login`, `/auth/callback` and `/auth/logout` keep the tokens in httpOnly `meal_*` cookies. `src/proxy.ts` matches `/admin` only: it refreshes the access token or redirects to `/login`. `getSession()` reads cookies, so call it inside `<Suspense>` and never inside `'use cache'`. Every Server Action that writes must check the session itself and send `Authorization: Bearer`; `queries.ts` must stay token-free because its cache is shared by all visitors. Link to `/auth/*` with `<a>`, never `<Link>` (prefetching would start or end sessions). Env vars: `APP_URL`, `KEYCLOAK_ISSUER`, `KEYCLOAK_CLIENT_ID`; `APP_URL` must be registered in the `meal-web` client, so login works only from that address, not from LAN IPs.
- **Meal photos**: `meal.imageName` is a file name in the API's storage. `mealImageUrl()` (`src/features/meals/images.ts`) turns it into `/meal-images/<name>`, a route handler that fetches the file from the API and serves it with an image content type (JPG, PNG and WebP only, never SVG). Render it with `MealPhoto`, which hides files that no longer exist.
- **Domain model**: a `Category` embeds its `Meal[]`; the meals page renders straight from `/categories`.
- **Routing**: `src/app/` uses route groups — `(menu)` (the menu at `/`, where the table QR codes point; `/meals` redirects there via `redirects()` in `next.config.ts`), `(auth)` (the `/login` page) and `(dashboard)` (`category`, `admin`). The root layout wraps every page in the shared `Header` / `Content` / `Footer` from `src/components/shared/`. The header has no nav links (customers don't see "Gestão"; staff go to `/admin` directly) and is not sticky.
- **Imports**: the `@/*` alias maps to the **repo root**, so imports are written `@/src/...` (not `@/...`).
- **Styling**: theme tokens are defined with Tailwind v4 `@theme` in `src/app/globals.css`, taken from the logo (navy + gold ring): `background`, `surface`, `line`, `primary` (gold fills only), `primary-ink` (gold as text/borders — darkened in light theme for contrast), `primary-contrast`, `text`, `muted`, `success`, `danger`, fixed `brand` navy, plus fonts `font-sans` (Nunito) and `font-display` (Young Serif, loaded in `layout.tsx`). Tokens are CSS variables with a dark (default) and a light set (`[data-theme="light"]`); `@theme inline` maps them to utilities, so never hard-code colors or use `dark:`. The theme is set on `<html data-theme>` by an inline `<head>` script (`src/utils/theme.ts`: localStorage, falling back to the system preference) and switched by `ThemeToggle` in the header; use the `light:` variant only for theme-specific tweaks. Use these utility names (`bg-surface`, `text-muted`, `font-display`) instead of raw colors. There is no `tailwind.config` file. Design conventions: the menu is mobile-first (opened from a QR code at the table). A dish with a photo is shown as a round plate with the logo's gold ring (`MealPlate`) beside its text; a dish without a photo is a printed-menu line (dish · · · · price with a gold dotted leader); never cards. Tapping a dish with a photo or details opens `MealSheet`, a native `<dialog>` bottom sheet. The category bar (`CategoryIndex`) is the only sticky element on the menu; prices go through `formatPrice` (`src/utils/format.ts`, "4 500 Kz"); restaurant facts (address, hours, phone) live in `src/config/restaurant.ts`; labels are sentence case (no all-caps eyebrows); global `:focus-visible` ring and `motion-reduce:` variants on animations. Long or conditional class lists use `clsx`, one argument per line grouped by concern (layout → size → spacing → border → colors → typography → effects/states), with conditionals as a final ternary argument; short lists (≤3 classes) stay plain strings.
- **`next.config.ts`**: allows remote images from `images.unsplash.com`, whitelists LAN IPs in `allowedDevOrigins` (add your IP there if dev-server HMR is blocked from another device), and rewrites `/meal/api/v1` to the backend.

UI copy and code comments are in Portuguese.

## OpenSpec workflow

The repo uses OpenSpec (`openspec/`, schema `spec-driven`) for planning changes. Use the `opsx:*` / `openspec-*` skills (propose → apply → archive) for feature work that should be spec-driven; proposals live in `openspec/changes/`, archived ones in `openspec/changes/archive/`.
