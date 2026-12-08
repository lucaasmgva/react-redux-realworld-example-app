# Conduit modernized

This repository modernizes the original React + Redux RealWorld Conduit frontend while preserving its user-visible behavior.
The migration replaces CRA and Redux, upgrades React and Router through explicit major-version boundaries, hardens Markdown rendering, and adds reproducible E2E and delivery automation.
The final application is a client-rendered Vite SPA backed by TanStack Query, native fetch, React 19, and React Router 8.

## Live demo

**https://react-redux-realworld-example-app-six.vercel.app**

![Conduit production home](docs/screenshot.png)

## Origin and license

Modernized from GoThinkster's original
[`react-redux-realworld-example-app`](https://github.com/gothinkster/react-redux-realworld-example-app),
an implementation of the [RealWorld](https://github.com/realworld-apps/realworld)
specification. The original attribution is preserved and this repository remains
available under the [MIT License](LICENSE.md), copyright © 2020 GoThinkster.

## Before and after

The values below are the comparable measurements recorded in
[`docs/migration-log.md`](docs/migration-log.md). The "After" column is a
December 8, 2026 snapshot of commit `7ae3203`, measured with Node.js 26.14.0.
Build and bundle measurements use the documented clean-build method; the bundle
columns describe the main application JavaScript artifact.

| Metric | Before | After |
| --- | ---: | ---: |
| Clean build time | 4.257 s | 0.327 s |
| Main JS, raw | 318,311 B | 388,708 B |
| Main JS, gzip | 88,904 B | 118,007 B |
| Direct dependencies | 16 | 7 |
| Dev dependencies | — | 25 |
| Installed dependencies | 1,448 | 388 |
| Source under `src/` + `scripts/` | 38 files / 2,378 lines | 49 files / 4,972 lines (38 prod + 11 test) |
| Redux reducers / actions | 8 application reducers, 9 store slices / 36 action types | None / none |
| `npm audit` findings | 3: 1 moderate, 1 high, 1 critical | 0 |
| React | 16.14.0 | 19.3.1 |
| React Router | 4.3.1 | 8.5.3 |
| Unit tests | — | 82 |
| Test files | — | 11 (10 in src/, 1 in scripts/) |
| Coverage (statements/branches/functions/lines) | — | 41.41% / 36.05% / 34.02% / 42.27% |

The final JavaScript bundle is larger mainly because the application now includes
modern React/Router runtimes, current Marked, and safe Markdown rendering. Runtime
CSS, fonts, and icons are self-hosted and are intentionally measured separately
from the main JavaScript artifact.

## Migration phases

Each milestone was kept reviewable and behavior-gated. Documentation commits are
listed where the milestone was documentation-only; implementation commits are
listed for code changes.

| Phase | Result | Commit |
| --- | --- | --- |
| 1. Behavioral baseline | Configurable API and six Playwright behavior scenarios | `6e6af9f` |
| 2. CRA → Vite | Replaced CRA with Vite and measured Rspack experimentally | `9d74353` |
| 3. TypeScript boundary | Added strict no-emit checking and typed API boundary | `42300a4` |
| 4. Compatibility matrix | Recorded the safe dependency staircase | `c3e4803` |
| 5. Redux → TanStack Query | Removed Redux and moved session state to context | `abcd30c` |
| 6. Router 4 → 5 | Adopted Router 5 APIs as a compatibility bridge | `df07ea2` |
| 7. Router 5 → 6 | Migrated routes, navigation, and `@username` matching | `eb7d181` |
| 8. React 16 → 17 | Completed the compatibility-step runtime upgrade | `0bc3135` |
| 9. React 17 → 18 | Adopted `createRoot` | `e14cf6a` |
| 10. TanStack Query 4 → 5 | Updated query and mutation semantics | `24a3124` |
| 11. Router 6 → 7 | Removed `react-router-dom` and simplified imports | `e1d6086` |
| 12. Automatic JSX runtime | Modernized compiler output | `8731e0f` |
| 13. React 19 | Upgraded React and documented retained lifecycles | `a532831` |
| 14. Router 8 | Completed the application-library version staircase | `4fc2856` |
| 15. Markdown/XSS | Added DOMPurify and a malicious-Markdown E2E scenario | `f77fe1e`, `6e494ff` |
| 16. Native fetch | Removed SuperAgent and cleared the audit findings | `73708ab` |
| 17. Self-hosted assets | Vendored the theme, fonts, icons, and notices | `484b08f` |
| 18. Deployment plan | Selected and documented Vercel delivery | `f22b3a0` |
| 19. Delivery | Added GitHub Actions, SPA routing, and production deployment | `615df78`, `70dfc78`, `c0e34cc` |
| 20. Closure | Final documentation, production screenshot, and honest backlog | `c41333a` |
| 21–34. Application hardening | Added strict TypeScript foundations, Strict Mode, function components, typed API schemas, error handling, unit tests, code splitting, React Compiler, and action forms | See migration log |
| 35. Data-layer stabilization | Aligned schemas and error handling with the real backend; expanded unit and E2E regression coverage | See migration log |
| 36. Production bundle and CSP | Removed axe from the production bundle and allowed API-provided HTTPS images | See migration log |
| 37. Accessibility gate | Added Playwright axe journeys and remediated the retained theme's contrast failures | `84ebfee` |
| 38. Quality gates and documentation | Added lint and Vitest to CI and reconciled the project documentation with the implemented state | `0eb6d3b` |
| 39. TypeScript component leaves | Converted the error list and pagination leaves to strictly typed TSX | `d9fd080` |
| 40. TypeScript article-list cluster | Converted article list and preview components to schema-derived TSX contracts | `ec42114` |
| 41. TypeScript article metadata | Converted article actions and metadata components to schema-derived TSX contracts | `30a9565` |
| 42. TypeScript comment leaves | Converted comment display leaves to TSX and made comment deletion keyboard-operable | `3b1da1c` |
| 43. TypeScript comment container | Converted comment input/container to TSX and restored typed API error rendering | `e3af44d` |
| 44. TypeScript shared navigation | Converted the header, banner, and tag selector to strict TSX | `f16c358` |
| 45. TypeScript Home feed view | Converted feed tabs and article-list composition to strict TSX | `42e3acc` |
| 46. Typed session context | Typed session state, callbacks, provider props, and context consumers | `83121e1` |
| 47. TypeScript Home route | Converted Home state, queries, callbacks, and view composition to strict TSX | `9f8998c` |
| 48. TypeScript auth routes | Converted login and registration actions, form payloads, and session handoff to strict TSX | `83f3a61` |
| 49. TypeScript profile routes | Converted profile views, follow mutation, article tabs, and favorites wrapper to strict TSX | `2481bae` |
| 50. TypeScript settings route | Converted the settings action, editable-user payload, session update, and form to strict TSX | `527d9d6` |
| 51. TypeScript editor route | Converted article create/update state, tags, route loading, and cache handoff to strict TSX | `05c653a` |
| 52. TypeScript article route | Converted the article view, Markdown rendering, comment queries/caches, route parameters, and mutation callbacks to strict TSX | `faf0227` |
| 53. TypeScript closure | Removed the last `.jsx` entry point, updated the HTML script reference, and dropped the `allowJs`/`checkJs` transition from `tsconfig.json` | `e3ce62f` |
| 54. Complete TypeScript lint | Enabled ESLint flat config with `@typescript-eslint`, `eslint-plugin-react`, and `eslint-plugin-react-hooks` for `.ts`/`.tsx`; set TypeScript to `^5.9.3`, resolved as `typescript@5.9.3` by `npm ls typescript` | `23111fb` |
| 55. Official React Compiler | Enabled `compiler: true` in `@vitejs/plugin-react`; expanded typecheck to app/test/e2e projects; added type-aware ESLint rules; removed legacy `@types/react-router` | `38beaf1` |
| 56. Architecture and API | Eliminated `undefined as TResponse`; added `AbortSignal` support; centralized HTTP 401 handling; converted `SessionProvider` to functional; removed `Promise.resolve().then()` hook bypasses; fixed query `enabled` conditions | `5560ce5` |
| 57. Tests and security | Expanded unit tests (+10), added component tests (ListErrors, ErrorBoundary), configured coverage thresholds, added cross-browser Playwright (Firefox, WebKit), added `Permissions-Policy` header, added Dependabot, pinned GitHub Actions by SHA | `19b873f` |
| 58. Performance and accessibility | Audited production bundle; added bundle budget script; preserved code splitting; expanded axe accessibility E2E coverage; documented manual accessibility and Lighthouse pendencies | `adb7e9a` |
| 59. Consolidation and release | Final clean-install audit; benchmarks; README reconciliation; architectural documentation; migration log completion; identity and versioning review; deployment validation; pending-items classification | `383a85c` |
| 60. Residual corrections A-B | Async editor, Profile pagination without useEffect, HTTP 401 by session, JWT synchronized, AbortSignal end-to-end, JSON vs empty body | `3116edc` |
| 61. Traceability and final classification | Documented the residual-correction matrix, gate evidence, final report, and PASS classification | `f43a326` |
| 62. Session-generation isolation | Captured token and generation per request, blocked stale auth responses, propagated AbortSignal through DELETE calls, and added Editor/Profile regression coverage | `b4ad5e3` |
| 63. Final regression tests | Editor (8 tests), Profile (6 tests), API cancellation coverage, bundle-budget exit-code tests, four-project typecheck, and zero lint errors | `354583c` |
| 64. Residual corrections and closure | Centralized session invalidation, authoritative auth snapshot, endpoint-specific 401 policy, concurrency and bundle-budget tests, expanded coverage, and fewer ESLint warnings | `abcc85e` |
| 65. AuthPolicy propagation + real concurrency | Per-endpoint authentication policy propagated; 5 A/B session concurrency tests; authoritative snapshot; generation rotation | `c8a893c` |
| 66. Strict Mode restoration + docs | Session restoration and backend-token consistency covered under Strict Mode, followed by the restoration fix; documentation recorded zero ESLint warnings and cross-browser E2E evidence | `46b6a50`, `28beb6a` |

The migration is tagged `v1.0-modernized` (commit `ad32424`, via `git rev-parse "v1.0-modernized^{commit}"`);
the final release is tagged `v2.0.0` (commit `04652b1`, via `git rev-parse "v2.0.0^{commit}"`),
whose GitHub Actions CI #25 completed successfully on December 8, 2026 UTC
(`2026-12-08T01:30:49Z`); the untouched licensed baseline remains tagged
`v0-original` (commit `ee72eba`, via `git rev-parse "v0-original^{commit}"`).

## Decisions

- **Behavior and automated accessibility are migration contracts.** The Playwright
  suite covers registration, login, article creation, Markdown sanitization,
  favorites, comments, following, and pagination, plus axe audits of public and
  authenticated pages against a disposable local backend.
- **Keep legacy-theme accessibility fixes scoped to affected surfaces.** Contrast
  overrides target article previews and home-page tags without changing the same
  metadata classes on dark article banners. **In one sentence:** accessibility fixes
  override the smallest legacy-theme surface that proves the cross-browser issue.
- **Change one axis at a time.** State, build tooling, Router majors, React majors,
  Query, JSX output, transport, security, assets, and delivery were separate
  milestones so regressions and measurements remained attributable.
- **Use TanStack Query for server state and context for the session.** The small JWT
  session did not justify retaining a global Redux store.
- **Keep session mutation callbacks stable across generation changes.** Session
  actions read the authoritative authentication snapshot when invoked instead of
  capturing the rendered generation, preventing completed authentication effects
  from repeatedly replacing browser history. **In one sentence:** session callbacks
  stay stable while generation changes remain monotonic and authoritative.
- **Preserve public behavior and URLs.** The original UI, English copy, RealWorld API
  shapes, JWT storage behavior, and routes such as `/@username` remain compatible.
- **Sanitize after parsing Markdown.** Marked parses article bodies and DOMPurify
  sanitizes the generated HTML before React inserts it.
- **Own runtime assets.** Theme CSS, three font families, and the required Ionicons
  glyphs are local; production does not depend on `demo.productionready.io` or a
  font CDN.
- **Keep CI and hosting responsibilities separate.** GitHub Actions performs quality
  and E2E checks. Vercel publishes the static SPA without a deployment token in CI.
- **Keep previews protected.** Vercel Preview URLs intentionally require Vercel
  login; production validation uses the public production alias after CI passes.
- **Keep static analysis incremental during the TypeScript migration.** CI runs the
  existing strict TypeScript boundary, JSX lint, and unit suite now; TypeScript-aware
  lint and hooks rules were introduced in Milestone 54 and are enforced on `.ts`/`.tsx`
  via ESLint flat config with `typescript-eslint` type-aware rules and `eslint-plugin-react-hooks`. **In one sentence:** first enforce every stable check, then widen each check in a reviewable milestone.
- **Model fetch cancellation as a rejected `AbortError`.** Test doubles preserve the
  Fetch API cancellation contract instead of synthesizing an invalid HTTP response.
  **In one sentence:** cancellation is an exception path, not an HTTP status.
- **Attach measurements to a reproducible snapshot.** Current metrics state the date,
  Node.js version, file scope, compression method, and exact Git reference rather than
  presenting mutable HEAD values as release constants. **In one sentence:** a metric
  is evidence only when its scope and reproduction method travel with it.

## Running locally

Requirements: Node.js 26, npm, Docker Desktop, and Linux containers for the local
backend/E2E environment.

### Frontend with the public API

```bash
npm ci
npm start
```

Vite prints the development URL when it starts (normally `http://localhost:5173`)
and the app defaults to the public
`https://api.realworld.show/api` backend. Override it with `VITE_API_URL` in an
ignored `.env.local` file when needed.

The production preview runs on `http://localhost:4100` via `npm run preview`
and is used for local production validation before deployment.

### Production build

```bash
npm run typecheck
npm run lint
npm run test
npm run test:coverage
npm run build
npm run check-bundle-budget
npm run preview
```

### Disposable local backend and E2E

To run the local API and database independently of the test runner, create an
ignored `.env.local` containing `VITE_API_URL=http://127.0.0.1:8000/api`, then run:

```bash
docker compose --file e2e/docker-compose.yml up --build --detach
npm start
```

The API is available at `http://127.0.0.1:8000/api`. Remove its containers and
database volume when finished:

```bash
docker compose --file e2e/docker-compose.yml down --volumes --remove-orphans
```

For the complete reproducible behavior suite:

```bash
npx playwright install chromium firefox webkit
npm run e2e
```

`npm run e2e` builds the pinned Django Ninja RealWorld backend through Docker
Compose, starts PostgreSQL 18, seeds the fixed follow target, builds the frontend
with `VITE_API_URL=http://127.0.0.1:8000/api`, runs nine behavior scenarios and two
axe accessibility scenarios, and removes the containers, network, and database
volume even after failure. Use `npm run e2e:headed` for a visible browser.

## Limitations and intentionally deferred work

- **Public API semantics are not verified.** The production smoke test created
  `smoke-test-mxc4st3g` and validated its harmless Markdown while authenticated.
  Later anonymous requests for the observed route slug, author list, and profile
  returned 404 or an empty list. Because the ephemeral account credential was not
  retained and the creation response's canonical API slug was not recorded, this
  does not prove account isolation, deletion, or persistence behavior.
- **The demo depends on a public third-party API.** It may be slow or unavailable.
  Treat submitted data as public and outside this repository's control even though
  visibility and persistence semantics are not verified.
- **The source migration to TypeScript is complete.** There are 0 `.js`/`.jsx`
  files, 14 `.ts` files, and 33 `.tsx` files under `src/`. Marco 69 converted
  `src/lib/auth-concurrency.test.js` to TypeScript. The `allowJs`/`checkJs`
  transition was removed from `tsconfig.json`, so every source and test file
  under `src/` is now strict TypeScript.
- **Session provider.** `SessionProvider` is a functional component (`useState`/`useEffect`/`useCallback`).
  It distinguishes HTTP 401 from transient failures using a monotonic session generation
  and an `AbortController` for session restoration cancellation.
- **Automated accessibility has defined limits.** Playwright runs axe against the
  supported WCAG 2.0, 2.1, and 2.2 A/AA rules on representative public and
  authenticated pages. This does not replace keyboard, screen-reader, zoom,
  reflow, cognitive-accessibility, or other manual testing.
- **Complete TypeScript lint.** ESLint 9 flat config covers `.ts`/`.tsx` with
  `@typescript-eslint` type-aware rules and `eslint-plugin-react-hooks` React Hooks
  rules. The gate enforces `npm run lint` (the script runs `eslint src --max-warnings 0`)
  (0 errors, 0 warnings).
- **TypeScript version.** `npm ls typescript` resolves `typescript@5.9.3` from the
  declared range `^5.9.3`. Commit `42300a4` introduced a declared
  `typescript@7.0.2`, which remained until Milestone 54 commit `23111fb` changed the
  declaration directly to `^5.9.3`.
- **React Compiler.** The production build uses the official `@vitejs/plugin-react` `compiler: true` option. React Compiler is configured but specific transformation markers were not found in production chunks (verified via static analysis); classified as configured but not independently verified in this environment. No manual `useMemo`/`useCallback`/`React.memo` was added beyond existing legitimate uses.
- **Rspack is not installed.** It was benchmarked in a disposable worktree, where
  Vite was faster and produced less raw output, so permanent dual-build complexity
  was rejected.
- **JWT remains in `localStorage`.** This preserves the RealWorld contract but keeps
  the known security trade-off of browser-readable tokens.
- **Unit coverage is focused on dense boundary logic.** The 82 Vitest tests cover API
  transport, response schemas, error mapping, session concurrency, bundle budget,
  and components (ListErrors, ErrorBoundary); user flows remain covered by the
  11 behavioral and accessibility Playwright scenarios.

- **Cross-browser E2E validated.** 11 Playwright scenarios × 3 browsers = 33 executions
  pass (Chromium, Firefox, WebKit). Two automated accessibility (axe) scenarios
  run in each browser (6 executions total), covering public and authenticated pages.
- **Lighthouse not executed locally.** Production performance was not measured with
  Lighthouse due to terminal environment constraints; bundle budget provides a
  deterministic performance gate instead.
- **Zero ESLint diagnostics.** `npm run lint` reports 0 errors and 0 warnings.

Detailed evidence, measurements, deployment history, and per-milestone rationale
remain in [`docs/migration-log.md`](docs/migration-log.md),
[`docs/compat-matrix.md`](docs/compat-matrix.md), and
[`docs/deployment-plan.md`](docs/deployment-plan.md).


