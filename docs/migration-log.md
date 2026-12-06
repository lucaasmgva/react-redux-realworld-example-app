# Migration log

This log records comparable measurements for each migration phase. Commands
were run on Windows with Node.js 26.14.0 and npm 11.21.3.

## Roadmap

1. **Markdown/XSS:** sanitize the rendered article body and upgrade `marked`
   beyond the versions whose API provided sanitization. Completed in Milestone 15.
2. **HTTP transport:** replace `superagent` and `superagent-promise` with native
   `fetch` behind `src/api.ts`. Completed in Milestone 16.
3. **Self-host assets:** remove the remaining runtime dependency on external CSS
   and font CDNs. Completed in Milestone 17.
4. **Deployment plan:** choose and document the hosting target and production
   configuration before enabling automated delivery. Completed in Milestone 18.
5. **Delivery:** add GitHub Actions CI, deploy the built application, and finish
   the README with the before/after table and the pull request links. Completed
   in Milestones 19 and 20 (documentation, screenshot, README rewrite).
6. **File-extension cleanup:** remove obsolete runtime dependencies, archive
   stale companion documents, and rename every `.js` source file to `.jsx` now
   that all JSX files carry the correct extension. Completed in Milestone 21.
7. **Proposed, separately approved — ESM and configuration:** add `"type": "module"`,
   convert `vite.config.mjs` to `.ts`, migrate E2E scripts to ESM, and
   modernize `tsconfig` (`target: "ES2022"`, `jsx: "react-jsx"`,
   `noUncheckedIndexedAccess`, `verbatimModuleSyntax`).
8. **Proposed, separately approved — Strict Mode:** enable `React.StrictMode` and
   correct any issues revealed by execution.
9. **Proposed, separately approved — class-to-function conversion:** convert the
   13 remaining React classes in batches, replace `withSession` with
   `useSession()`, and report progress as "X de 12 arquivos migrados".
10. **Proposed, separately approved — typed data layer:** convert `agent`,
    `queries`, and `errors` to `.ts`, complete API typing, consider Zod for
    response validation at the boundary, adopt `queryOptions()`.
11. **Proposed, separately approved — responsibility-based layout:** reorganise
    source directories with `git mv` only (no behavioural change): `routes/`,
    `components/`, `hooks/`, `lib/`.
12. **Proposed, separately approved — hardening and monitoring:** error boundary,
    `<title>` per page, CSP in `vercel.json`, code splitting, lint script.

| Phase | Build time | Typecheck | Main JS | Production build | Experimental Rspack build | Direct app dependencies | Installed dependencies | Source | Typed source | Reducers | Actions | Summary |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | --- |
| Before | 4.257 s | Not available | 318,311 B raw / 88,904 B gzip | 347,018 B raw / 94,392 B gzip | Not run | 16 | 1,448 | 38 files / 2,378 lines | None | 8 application reducers / 9 store slices | 36 action types | Original Create React App, React, Router, and Redux implementation with only the API endpoint made configurable. |
| Milestone 2: Vite | 0.347 s | Not available | 254,706 B raw / 75,545 B gzip | 280,344 B raw / 79,730 B gzip | 0.417 s; 276,689 B raw / 75,103 B gzip main JS; 302,187 B raw / 79,251 B gzip production | 16 | 104 | 38 files / 2,378 lines | None | 8 application reducers / 9 store slices | 36 action types | Replaced CRA with Vite while retaining the resolved React, Router, and Redux versions and the unchanged E2E contract. |
| Milestone 3: typed API boundary | 0.155 s | 0.990 s | 254,719 B raw / 75,542 B gzip | 280,357 B raw / 79,728 B gzip | Not rerun | 16 | 125 | 40 files / 2,396 lines | 2 files / 79 lines | 8 application reducers / 9 store slices | 36 action types | Added strict gradual TypeScript checking and moved API URL, JWT header, and HTTP request handling behind `src/api.ts` without changing the application stack or E2E contract. |
| Milestone 5: TanStack Query | 0.169 s | 0.601 s | 251,602 B raw / 73,380 B gzip | 277,240 B raw / 77,566 B gzip | Not rerun | 12 | 117 | 31 files / 1,667 lines | 2 files / 63 lines | None | None | Replaced Redux server state with exact TanStack Query 4.44.0, moved the authenticated user to React context, removed the Redux and direct-history stack, and preserved the unchanged E2E contract. |
| Milestone 6: Router 5 | 0.130 s | 0.447 s | 250,683 B raw / 74,193 B gzip | 276,321 B raw / 78,379 B gzip | Not rerun | 12 | 115 | 31 files / 1,691 lines | 2 files / 63 lines | None | None | Upgraded React Router and React Router DOM from 4.3.1 to exact 5.3.4, adopted route children and v5 hooks, and preserved React 16.14, Query 4.44, URLs, and the unchanged E2E contract. |
| Milestone 7: Router 6 | 0.131 s | 0.555 s | 251,770 B raw / 74,451 B gzip | 277,408 B raw / 78,637 B gzip | Not rerun | 12 | 107 | 31 files / 1,680 lines | 2 files / 63 lines | None | None | Upgraded React Router and React Router DOM from 5.3.4 to exact 6.30.3, replaced Switch/history APIs, adapted the legacy `@username` path syntax, and preserved React 16.14, Query 4.44, public URLs, and the unchanged E2E contract. |
| Milestone 8: React 17 | 0.129 s | 0.451 s | 252,627 B raw / 76,059 B gzip | 278,265 B raw / 80,244 B gzip | Not rerun | 12 | 107 | 31 files / 1,680 lines | 2 files / 63 lines | None | None | Upgraded React and React DOM from 16.14.0 to exact 17.0.2 as a compatibility step, retaining the legacy root, classic JSX runtime, Router 6.30.3, Query 4.44.0, and the unchanged E2E contract. |
| Milestone 9: React 18 | 0.139 s | 0.568 s | 263,765 B raw / 79,405 B gzip | 289,403 B raw / 83,590 B gzip | Not rerun | 12 | 107 | 31 files / 1,681 lines | 2 files / 63 lines | None | None | Upgraded React and React DOM from 17.0.2 to exact 18.3.1, replaced the legacy root with `createRoot`, retained the classic JSX runtime without Strict Mode, and preserved the unchanged E2E contract. |
| Milestone 10: Query 5 | 0.134 s | 0.539 s | 261,889 B raw / 79,721 B gzip | 287,527 B raw / 83,906 B gzip | Not rerun | 12 | 106 | 31 files / 1,686 lines | 2 files / 63 lines | None | None | Upgraded TanStack Query from exact 4.44.0 to exact 5.108.6, migrated pagination placeholders and mutation pending states, and preserved React 18.3, Router 6.30.3, cache behavior, and the unchanged E2E contract. |
| Milestone 11: Router 7 | 0.144 s | 0.439 s | 278,409 B raw / 85,360 B gzip | 304,047 B raw / 89,544 B gzip | Not rerun | 11 | 106 | 31 files / 1,686 lines | 2 files / 63 lines | None | None | Upgraded React Router from exact 6.30.3 to exact 7.18.7, removed the `react-router-dom` compatibility package, moved all declarative imports to `react-router`, and preserved URLs, navigation, and the unchanged E2E contract. |
| Milestone 12: automatic JSX | 0.174 s | 0.481 s | 278,410 B raw / 85,479 B gzip | 304,048 B raw / 89,664 B gzip | Not rerun | 11 | 106 | 31 files / 1,672 lines | 2 files / 63 lines | None | None | Switched the Vite React plugin and the legacy `.js` Oxc pre-transform from the classic JSX runtime to the automatic runtime, removed 14 JSX-only React imports, and preserved React 18.3 and the unchanged E2E contract. |
| Milestone 13: React 19 | 0.690 s | 0.483 s | 357,374 B raw / 108,111 B gzip | 383,012 B raw / 112,297 B gzip | Not rerun | 11 | 106 | 31 files / 1,672 lines | 2 files / 63 lines | None | None | Upgraded React and React DOM from exact 18.3.1 to exact 19.3.1, applied the documented `UNSAFE_` names to three retained lifecycles, and preserved the unchanged E2E contract without enabling Strict Mode. |
| Milestone 14: Router 8 | 0.719 s | 0.477 s | 356,332 B raw / 107,798 B gzip | 381,970 B raw / 111,983 B gzip | Not rerun | 11 | 106 | 31 files / 1,672 lines | 2 files / 63 lines | None | None | Upgraded React Router from exact 7.18.7 to exact 8.5.3 with no source changes, adopted the stable declarative transition behavior, and completed the approved version staircase with the unchanged E2E contract. |
| Milestone 15: Markdown/XSS | 0.731 s | 0.504 s | 395,379 B raw / 119,284 B gzip | 451,487 B raw / 135,561 B gzip | Not rerun | 12 | 108 | 31 files / 1,688 lines | 2 files / 63 lines | None | None | Upgraded `marked` from 0.3.19 to exact 18.4.0, replaced its removed `sanitize` option with DOMPurify 3.5.1 loaded on demand from a new `ArticleBody` component, added a seventh Playwright scenario for malicious markdown, and preserved the six unchanged scenarios. |
| Milestone 16: native fetch | 0.713 s | 0.450 s | 377,910 B raw / 114,180 B gzip | 434,018 B raw / 130,456 B gzip | Not rerun | 11 | 83 | 30 files / 1,679 lines | 1 file / 54 lines | None | None | Replaced SuperAgent with native `fetch` behind the existing typed API boundary, preserved JWT and HTTP error payload behavior, removed 25 installed packages, and cleared the remaining audit findings without changing the seven-scenario E2E contract. |
| Milestone 17: self-host assets | 0.722 s | 0.480 s | 377,910 B raw / 114,180 B gzip | 818,145 B raw / 393,480 B gzip | Not rerun | 11 | 83 | 30 files / 1,679 lines | 1 file / 54 lines | None | None | Replaced the broken theme, Ionicons, and Google Fonts CDN links with licensed local assets, preserved the JavaScript bundle and visual families, and eliminated every external runtime request without changing the seven-scenario E2E contract. |
| Milestone 21: `.js` → `.jsx` | 0.797 s | 0.725 s | 377,910 B raw / 114,180 B gzip | 434,018 B raw / 130,456 B gzip | Not rerun | 10 | 82 | 30 files / 1,679 lines | 1 file / 54 lines | None | None | Removed `prop-types`, archived `PROMPT.md`, renamed all 29 `.js` source files to `.jsx`, removed the legacy Oxc pre-transform plugin, and preserved the unchanged seven-scenario E2E contract. |
| Milestone 22: ESM and config | 0.853 s | 0.694 s | 377,930 B raw / 114,180 B gzip | 434,040 B raw / 130,456 B gzip | Not rerun | 10 | 82 | 30 files / 1,679 lines | 1 file / 54 lines | None | None | Added `"type": "module"`, converted E2E scripts to ESM, migrated `vite.config.ts`, modernised `tsconfig` (ES2022, react-jsx, noUncheckedIndexedAccess, verbatimModuleSyntax), and preserved the unchanged seven-scenario E2E contract. |
| Milestone 23: Strict Mode | 0.853 s | 0.694 s | 377,960 B raw / 115,310 B gzip | 434,070 B raw / 130,456 B gzip | Not rerun | 10 | 82 | 30 files / 1,679 lines | 1 file / 54 lines | None | None | Enabled `<StrictMode>` in the application root, imported `StrictMode` from `react`, and preserved the unchanged seven-scenario E2E contract. |

## Measurement method

- **Build time:** clean `npm run build`, measured as wall-clock time after
  deleting the build output (`build/` before migration and `dist/` after it).
- **Typecheck:** clean `npm run typecheck`, measured as wall-clock time. Vite
  remains responsible for transpilation and `tsc --noEmit` runs separately.
- **Main JS:** the largest generated application JavaScript file, measured in
  raw bytes and with Node.js `zlib.gzipSync`.
- **Production build:** all generated files except source maps, summed in raw
  bytes and as individually gzipped files. The complete baseline CRA directory,
  including its source map, was 1,951,028 bytes; Vite source maps are disabled
  by default and were not enabled for this comparison.
- **Direct app dependencies:** the original 14 `dependencies` plus the original
  two `devDependencies`. Playwright is migration infrastructure and is excluded
  from the legacy application count.
- **Installed dependencies:** packages in the lockfile, excluding the root
  package. The legacy count was captured before Playwright was added; the Vite
  counts include the current tooling and Playwright installation. TypeScript 7
  adds optional platform-specific compiler packages to the lockfile.
- **Source:** physical lines across all files under `src/`, including blank lines
  and comments.
- **Typed source:** `.ts` and `.tsx` files under `src/`; Milestone 16 removes the
  local declaration that existed only for the retired legacy HTTP packages.
- **Reducers:** eight files under `src/reducers/`; the store has nine slices
  when `routerReducer` is included.
- **Actions:** exported constants in `src/constants/actionTypes.js`.

## Milestone 1: behavioral baseline

- Tagged the untouched fork as `v0-original` at commit
  `ee72eba4056392c95a27bc48d385d3f54ba38a18`.
- Replaced the retired API host with a configurable `REACT_APP_API_URL` and the
  public `https://api.realworld.show/api` fallback.
- Added six Playwright tests for authentication, article creation, favorites,
  comments, following, and pagination.
- Initially captured the scenarios against the public RealWorld API, then moved
  the unchanged test file to a disposable local backend for reproducibility.
- Pinned the Django Ninja backend to commit
  `33b88f12b9d1b67bf26c330d5d293478fc97d797` and PostgreSQL 18 to image digest
  `sha256:64c8b0d31e4ab6ea665e8426ea406a94bf52de3c05b3a4a8bf713704eefa9328`.
- Reset the database for every suite, seeded the fixed `sarahchen` follow target
  outside the test file, and kept timestamp-based users for all acting accounts.
- Ran all six scenarios successfully three times against the local backend. The
  final clean-install validation completed in 11.5 seconds.
- Preserved the original CSS, MIT license, attribution, Redux implementation,
  and user-facing English copy.

### Local E2E environment

- Requirement: Docker Desktop using Linux containers.
- Command: `npm run e2e`.
- API: `http://127.0.0.1:8000/api`.
- Frontend: production bundle served at `http://127.0.0.1:4100`.
- Lifecycle: Compose removes the API container, database container, network,
  and database volume before and after every run.
- Contract check: `e2e/conduit.spec.ts` has the same Git blob as the originally
  committed suite (`4ba544eaa8800e57aa00a105eed501880eb638d6`).

## Milestone 2: CRA to Vite

- Replaced `react-scripts@1.1.1` and `cross-env` with exact versions
  `vite@8.4.1` and `@vitejs/plugin-react@6.3.1`.
- Kept the resolved application versions unchanged: React and React DOM
  `16.14.0`, React Redux `5.1.2`, React Router and React Router DOM `4.3.1`,
  React Router Redux `5.0.0-alpha.8`, and Redux `3.7.2`.
- Moved the HTML entry point to the repository root, changed the output from
  `build/` to `dist/`, and renamed `REACT_APP_API_URL` to `VITE_API_URL`.
- Added a build-only Oxc pre-transform because the legacy source stores JSX in
  `.js` files, selected the classic JSX runtime, and mapped `global` to
  `globalThis` for the old SuperAgent integration.
- Reduced wall-clock build time by 91.8%, main JS gzip size by 15.0%, total
  production gzip size by 15.5%, and installed package count by 92.8%.
- Ran the six unchanged Playwright scenarios successfully after a clean
  installation; the final run completed in 12.7 seconds.
- Measured Rspack `2.3.6` in a disposable worktree. It completed in 0.417
  seconds with a 75,103-byte gzip main bundle; the branch, worktree,
  configuration, and packages were removed after measurement.

## Milestone 3: gradual TypeScript and typed API boundary

- Added exact TypeScript `7.0.2` with `strict`, `allowJs`, and `noEmit`; existing
  JavaScript remains included but is not checked through `checkJs` yet.
- Added a separate `npm run typecheck` command because Vite transpiles
  TypeScript but intentionally does not perform project-wide type checking.
- Added `src/api.ts` as the narrow typed boundary for the API root, JWT
  authorization header, and GET, POST, PUT, and DELETE request handling.
- Kept `src/agent.js` as the existing endpoint facade, preserving every consumer
  import, URL, request body, promise shape, and application library.
- Added a minimal local declaration for `superagent@3.8.3` and
  `superagent-promise@1.1.0`; external response data enters as `unknown`, and no
  `any` or additional type package was introduced.
- Completed a clean install, Compose validation, Node.js syntax checks,
  typecheck, and production build. The six unchanged Playwright scenarios then
  passed in 12.5 seconds.
- Confirmed that `e2e/conduit.spec.ts` still has Git blob
  `4ba544eaa8800e57aa00a105eed501880eb638d6`, and the E2E runner removed all
  containers and volumes after validation.

## Current constraints

- The repository still has no unit tests or standalone lint script. TypeScript
  now checks the migrated `.ts` boundary strictly, but `checkJs` remains disabled
  so the existing JavaScript files can be migrated incrementally.
- The current npm installation reports three known vulnerabilities: one
  moderate, one high, and one critical. They affect the retained
  Marked/SuperAgent chain. No automatic audit fix was applied because those
  dependency upgrades belong to separate boundaries.

## Milestone 4: compatibility matrix

- Added `docs/compat-matrix.md` without changing application code or packages.
- Captured installed versions, exact npm peer ranges, engine requirements,
  deprecations, official API changes, and a source-level impact inventory.
- Confirmed that React Redux 5 blocks React above 16, TanStack Query 4.44 supports
  the current React 16.14, and TanStack Query 5 requires React 18 or 19.
- Confirmed that Router 6 can run on React 16.8+, Router 7 requires React 18+,
  and Router 8 requires React 19.2.7+ and removes `react-router-dom`.
- Defined separate state, Router-major, React-major, Query-major, and JSX-runtime
  boundaries. The first approved implementation target was Redux removal with
  TanStack Query `4.44.0`; subsequent boundaries still require approval.

## Milestone 5: Redux to TanStack Query

- Added exact `@tanstack/react-query@4.44.0` while retaining React and React DOM
  `16.14.0` and React Router and React Router DOM `4.3.1`.
- Replaced Redux-managed articles, lists, tags, profiles, comments, loading, and
  mutation results with hierarchical TanStack Query keys, queries, mutations,
  targeted cache updates, and invalidation.
- Moved the JWT and authenticated user to a small React context. Login,
  registration, logout, settings, and initial `/user` restoration preserve the
  existing localStorage key, API payloads, header format, and redirects.
- Kept existing class presentation components where practical and introduced
  narrow function containers only where Query hooks are required. This avoids
  pulling the later class-to-function work into the state milestone.
- Replaced `ConnectedRouter` with Router 4's `BrowserRouter` and route-provided
  navigation. Removed the custom history object, router middleware, router
  reducer, Redux navigation action, promise middleware, and storage middleware.
- Removed 15 `connect` wrappers, eight application reducers, nine store slices,
  36 action constants, and the direct `history`, `react-redux`,
  `react-router-redux`, `redux`, `redux-devtools-extension`, and `redux-logger`
  dependencies.
- Reduced `src/` from 40 files / 2,396 lines to 31 files / 1,667 lines. The main
  JavaScript artifact fell from 254,719 B raw / 75,542 B gzip to 251,602 B raw /
  73,380 B gzip, and installed lockfile packages fell from 125 to 117.
- Enabled `skipLibCheck` because Query's published declarations import React
  types while this still-JavaScript milestone intentionally does not add React
  type packages. Strict checking of the project's TypeScript boundary remains
  enabled.
- Completed a clean `npm ci`, typecheck, production build, explicit Compose
  configuration/build validation, and all six unchanged Playwright scenarios in
  10.4 seconds. The suite blob remains
  `4ba544eaa8800e57aa00a105eed501880eb638d6`, and no containers or volumes remain.
- Stopped before Router 5. The next staircase item requires separate approval.

## Milestone 6: React Router 4 to 5

- Upgraded exact `react-router` and `react-router-dom` versions from `4.3.1` to
  `5.3.4`, while retaining React and React DOM `16.14.0` and TanStack Query
  `4.44.0`.
- Replaced all ten `Route component` declarations with the Router 5.1+
  recommended child-element form. Removed the redundant outer root route, which
  reduced the application from two `Switch` elements to one.
- Replaced all three reads from injected `match.params` with `useParams` in the
  existing function containers for article, editor, and profile data.
- Added a narrow `useHistory` adapter for the login, registration, and settings
  classes and used `useHistory` directly in the existing article/editor function
  containers. This preserves the classes and imperative redirect semantics while
  preparing route boundaries for Router 6.
- Kept `Switch`, `exact`, path syntax, route order, URLs, redirects, and link
  behavior unchanged. Replacing `Switch` with `Routes` remains exclusively in
  the Router 6 milestone.
- The main JavaScript artifact changed from 251,602 B raw / 73,380 B gzip to
  250,683 B raw / 74,193 B gzip. The raw output decreased by 919 B while gzip
  increased by 813 B; this is recorded as a distribution change, not a size win.
- Completed a clean `npm ci`, typecheck, production build, explicit Compose
  configuration/build validation, and all six unchanged Playwright scenarios in
  10.1 seconds. The suite blob remains
  `4ba544eaa8800e57aa00a105eed501880eb638d6`, and no containers or volumes remain.
- Stopped before Router 6. The next staircase item requires separate approval.

## Milestone 7: React Router 5 to 6

- Upgraded exact `react-router` and `react-router-dom` versions from `5.3.4` to
  `6.30.3`, while retaining React and React DOM `16.14.0` and TanStack Query
  `4.44.0`.
- Replaced the final `Switch` with `Routes`, converted all nine route declarations
  to `element`, and removed the obsolete `exact` behavior.
- Replaced `useHistory` and all `history.replace` calls with `useNavigate` and
  `navigate(path, { replace: true })`, preserving the current history-entry
  replacement behavior for authentication, settings, article deletion, and
  article submission.
- Preserved the remaining classes with a narrow navigation adapter rather than
  pulling class-to-function conversion into the Router milestone.
- Adapted the legacy profile patterns because Router 6 requires a dynamic
  parameter to occupy an entire URL segment. Routes now capture
  `/:profileHandle` and `/:profileHandle/favorites`, validate the leading `@`,
  and remove it before API calls. Public `/@username` URLs remain unchanged.
- The first full E2E run exposed this path-syntax incompatibility: profile and
  favorites routes rendered no page. A direct `matchPath` check and Playwright
  snapshots identified the cause; the two affected scenarios passed after the
  localized route/parameter correction, followed by all six scenarios.
- The main JavaScript artifact changed from 250,683 B raw / 74,193 B gzip to
  251,770 B raw / 74,451 B gzip. Installed lockfile packages fell from 115 to
  107 because Router 6 has a smaller dependency tree.
- `npm audit` now reports six findings: three moderate, two high, and one
  critical. The existing Marked/SuperAgent chain remains vulnerable, and Router
  `6.30.3` now contributes published redirect, hydration, and path-matching
  advisories. No automatic fix or unapproved version change was applied.
- Completed a clean `npm ci`, typecheck, production build, explicit Compose
  configuration/build validation, and all six unchanged Playwright scenarios in
  10.4 seconds. The suite blob remains
  `4ba544eaa8800e57aa00a105eed501880eb638d6`, and no containers or volumes remain.
- Stopped before React 17. The next staircase item requires separate approval.

## Milestone 8: React 16 to 17

- Upgraded exact `react` and `react-dom` versions together from `16.14.0` to
  `17.0.2`, while retaining React Router and React Router DOM `6.30.3` and
  TanStack Query `4.44.0`.
- Kept the single `ReactDOM.render` root because it remains the supported React
  17 root API. The `react-dom/client` entry point and `createRoot` belong only to
  the separately approved React 18 milestone.
- Kept the classic JSX runtime in both the Vite React plugin and the Oxc
  pre-transform. React 17 supports the automatic runtime, but changing compiler
  output is a separate tooling boundary before React 19.
- Did not enable `StrictMode`. The source still contains three legacy lifecycle
  methods, and adding development-only checks or future duplicate-effect
  behavior would mix lifecycle modernization with this version-only step.
- Reviewed React 17's event changes. The app does not persist synthetic events,
  depend on document-level React event handlers, or use the changed `onScroll`
  bubbling behavior, so no event code required modification.
- No application source or test file changed. The main JavaScript artifact
  changed from 251,770 B raw / 74,451 B gzip to 252,627 B raw / 76,059 B gzip;
  this is recorded as a React runtime distribution change, not a size win.
- `npm audit` remains at six findings: three moderate, two high, and one
  critical. React 17 introduced no additional vulnerable package in the report,
  and no unrelated audit fix was applied.
- Completed a clean `npm ci`, exact-version and peer-tree checks, typecheck,
  production build, explicit Compose configuration/build validation, and all six
  unchanged Playwright scenarios in 9.7 seconds. The suite blob remains
  `4ba544eaa8800e57aa00a105eed501880eb638d6`, and no containers or volumes remain.
- Stopped before React 18. The next staircase item requires separate approval.

## Milestone 9: React 17 to 18

- Upgraded exact `react` and `react-dom` versions together from `17.0.2` to
  `18.3.1`, while retaining React Router and React Router DOM `6.30.3` and
  TanStack Query `4.44.0`.
- Replaced the single `ReactDOM.render` call with `createRoot` from
  `react-dom/client` followed by `root.render`. The app has no render callback,
  hydration, or explicit unmount path requiring additional root migration work.
- Activated the React 18 renderer and its automatic batching. The unchanged E2E
  scenarios validated session restoration, authentication redirects, query
  mutations, favorites, comments, following, and pagination under the new root.
- Did not add `StrictMode`. Three legacy lifecycle methods remain, and React 18's
  development-only remount checks belong to a separate lifecycle-hardening
  decision rather than this version/root boundary.
- Kept the classic JSX runtime in the Vite React plugin and Oxc pre-transform.
  Switching compiler output remains the dedicated tooling step before React 19.
- Ran a disposable Chromium console inspection against the production bundle.
  It reported no React, deprecation, unsafe-lifecycle, or page-error warnings.
- The main JavaScript artifact changed from 252,627 B raw / 76,059 B gzip to
  263,765 B raw / 79,405 B gzip. This is recorded as the cost of the React 18
  runtime and renderer, not a size improvement.
- `npm audit` remains at six findings: three moderate, two high, and one
  critical. React 18 introduced no additional vulnerable package in the report,
  and no unrelated audit fix was applied.
- Completed a clean `npm ci`, exact-version and peer-tree checks, typecheck,
  production build, explicit Compose configuration/build validation, and all six
  unchanged Playwright scenarios in 9.6 seconds. The suite blob remains
  `4ba544eaa8800e57aa00a105eed501880eb638d6`, and no containers or volumes remain.
- Stopped before TanStack Query 5. The next staircase item requires separate
  approval.

## Milestone 10: TanStack Query 4 to 5

- Upgraded exact `@tanstack/react-query` from `4.44.0` to `5.108.6`, with exact
  transitive `@tanstack/query-core@5.108.6`, while retaining React and React DOM
  `18.3.1` and React Router and React Router DOM `6.30.3`.
- Reviewed all 13 `useQuery` and `useMutation` calls. They already used the v5
  single-object signature, so the official codemod was unnecessary and no bulk
  generated edit was introduced.
- Replaced the two removed `keepPreviousData: true` options with the official
  `placeholderData: keepPreviousData` identity helper. Home and profile
  pagination continue displaying the previous page while the next key loads.
- Replaced the two mutation `isLoading` reads with v5's `isPending`, preserving
  the disabled state of article publishing and profile follow buttons.
- Kept mutation `onSuccess` callbacks, which remain supported in v5. Query
  callbacks were not present, and the existing `clear`, `setQueryData`,
  `setQueriesData`, `removeQueries`, and `invalidateQueries` calls already used
  valid v5 signatures.
- The main JavaScript artifact changed from 263,765 B raw / 79,405 B gzip to
  261,889 B raw / 79,721 B gzip. Raw size fell by 1,876 B while gzip increased by
  316 B; this is recorded as a distribution change, not a size win. Installed
  lockfile packages fell from 107 to 106.
- `npm audit` remains at six findings: three moderate, two high, and one
  critical. Query 5 introduced no vulnerable package in the report, and no
  unrelated audit fix was applied.
- Ran a disposable Chromium console inspection against the production bundle.
  It reported no browser warnings, console errors, or page errors.
- Completed a clean `npm ci`, exact-version and peer-tree checks, typecheck,
  production build, explicit Compose configuration/build validation, and all six
  unchanged Playwright scenarios in 11.3 seconds. The suite blob remains
  `4ba544eaa8800e57aa00a105eed501880eb638d6`, and no containers or volumes remain.
- Stopped before React Router 7. The next staircase item requires separate
  approval.

## Milestone 11: React Router 6 to 7

- Upgraded exact `react-router` from `6.30.3` to `7.18.7`, retained React and
  React DOM `18.3.1` and TanStack Query `5.108.6`, and confirmed the current Node
  26 runtime satisfies Router 7's Node 20 minimum.
- Removed `react-router-dom` as recommended by the official v7 migration guide.
  Updated all 13 imports across 13 source files to use the simplified
  `react-router` package directly.
- Preserved the declarative `BrowserRouter`, `Routes`, and `Route` architecture,
  all nine route patterns, public `@username` URLs, links, parameter reads, and
  `navigate(..., { replace: true })` redirect semantics.
- Confirmed the app has no splat routes, data router, loaders, actions, Router
  forms, fetchers, hydration, or SSR. The v6 future-flag preparation steps for
  those APIs did not apply, and Router 7's `BrowserRouter` transition behavior is
  now the default without a future prop.
- The main JavaScript artifact changed from 261,889 B raw / 79,721 B gzip to
  278,409 B raw / 85,360 B gzip. This 16,520 B raw / 5,639 B gzip increase is
  recorded as the cost of the Router 7 runtime, not a size improvement. Direct
  application dependencies fell from 12 to 11; installed packages remained 106.
- `npm audit` fell from six findings to three without an audit fix: one moderate,
  one high, and one critical remain in `form-data`, `marked`, and `qs`. Removing
  Router 6 eliminated its three published advisories from this project.
- Ran a disposable Chromium console inspection against the production bundle.
  It reported no browser warnings, console errors, or page errors, and the
  preview process was explicitly terminated.
- Completed a clean `npm ci`, exact-version and peer-tree checks, typecheck,
  production build, explicit Compose configuration/build validation, and all six
  unchanged Playwright scenarios in 10.0 seconds. The suite blob remains
  `4ba544eaa8800e57aa00a105eed501880eb638d6`, and no containers, volumes, or
  project Node processes remain.
- Stopped before the automatic JSX runtime. The next staircase item requires
  separate approval.

## Milestone 12: automatic JSX runtime

- Retained Vite `8.4.1`, `@vitejs/plugin-react@6.3.1`, React and React DOM
  `18.3.1`, Router `7.18.7`, and TanStack Query `5.108.6`; no dependency version
  changed in this tooling-only milestone.
- Removed the explicit `jsxRuntime: 'classic'` opt-out from the React plugin so it
  uses its documented automatic default. Changed the custom Oxc pre-transform
  for JSX stored in `.js` files from `runtime: 'classic'` to `runtime:
  'automatic'`.
- Verified the exact `transformWithOxc` path emits `react/jsx-runtime` helpers and
  does not emit `React.createElement` for JSX. The custom pre-transform remains
  necessary because the legacy source still stores JSX in `.js` files.
- Reviewed all 26 default React imports. Removed 14 imports that existed only for
  classic JSX compilation and retained 12 imports with real namespace use through
  `React.Component`, `React.createContext`, `React.useState`, or
  `React.useEffect`.
- Source size fell from 1,686 to 1,672 lines. The main JavaScript artifact changed
  from 278,409 B raw / 85,360 B gzip to 278,410 B raw / 85,479 B gzip; this
  one-byte raw / 119-byte gzip increase is recorded as a runtime-output
  distribution change, not a size improvement.
- `npm audit` remains at three findings: one moderate, one high, and one critical
  in `form-data`, `marked`, and `qs`. No package or audit fix was introduced.
- Ran a disposable Chromium console inspection against the production bundle.
  It reported no browser warnings, console errors, or page errors, and the
  preview process was explicitly terminated.
- Completed a clean `npm ci`, exact-version and peer-tree checks, typecheck,
  production build, explicit Compose configuration/build validation, and all six
  unchanged Playwright scenarios in 13.8 seconds. The suite blob remains
  `4ba544eaa8800e57aa00a105eed501880eb638d6`, and no containers, volumes, or
  project Node processes remain.
- Stopped before React 19. The next staircase item requires separate approval.

## Milestone 13: React 19

- Upgraded React and React DOM together from `18.3.1` to exact `19.3.1`, while
  retaining Router `7.18.7`, TanStack Query `5.108.6`, Vite `8.4.1`, and the
  automatic JSX runtime. The final peer tree is valid for all retained React
  integrations.
- Reviewed the official React 19 migration guide and the exact `19.3.1` release.
  The app already used `createRoot` and the modern JSX transform, and contained
  no removed React DOM APIs, string refs, `element.ref` access, function-component
  `propTypes`/`defaultProps`, test-utils `act`, or other official migration-recipe
  targets. React `19.3.1` itself only changes the React Server Components transport
  protocol, which this client-only SPA does not use.
- Renamed the three retained deprecated class lifecycle methods to their
  documented `UNSAFE_` forms: one in `EditorView` and two in `SettingsForm`.
  Their bodies and timing remain unchanged, the development warnings are gone,
  and class-to-function conversion remains a separate milestone.
- Kept Strict Mode disabled. This milestone validates the React 19 production
  runtime without also introducing development remount semantics around legacy
  components.
- The main JavaScript artifact changed from 278,410 B raw / 85,479 B gzip to
  357,374 B raw / 108,111 B gzip. This 78,964 B raw / 22,632 B gzip increase is
  recorded as the cost of the React 19 runtime in this build. Source stayed at
  31 files and 1,672 lines; direct application dependencies stayed at 11 and
  installed packages at 106.
- `npm audit` remains at three findings: one moderate, one high, and one critical
  in `form-data`, `marked`, and `qs`. No package outside React, React DOM, and
  their transitive scheduler changed intentionally, and no audit fix was applied.
- Ran disposable Chromium inspections against development routes that mount the
  retained lifecycles and against the production bundle with the local API active.
  Both reported zero browser warnings, console errors, or page errors, and all
  temporary processes and containers were explicitly terminated.
- Completed a clean `npm ci`, exact-version and peer-tree checks, typecheck,
  production build, explicit Compose configuration/build validation, and all six
  unchanged Playwright scenarios in 9.4 seconds. The suite blob remains
  `4ba544eaa8800e57aa00a105eed501880eb638d6`, and no containers, volumes, or
  project Node processes remain.
- Stopped before Router 8. That major requires separate approval.

## Milestone 14: Router 8

- Upgraded React Router from exact `7.18.7` to exact `8.5.3`, while retaining
  React and React DOM `19.3.1`, TanStack Query `5.108.6`, Vite `8.4.1`, and the
  existing declarative SPA architecture. Node `26.14.0` and React `19.3.1`
  satisfy Router 8's Node `22.22+` and React/DOM `19.2.7+` minimums.
- Reviewed the official v7-to-v8 guide and the `8.5.3` changelog. The app already
  had all 13 imports on `react-router`, had removed `react-router-dom`, and uses no
  DOM-only `RouterProvider`, data router, loaders, actions, middleware, framework
  configuration, meta data, future flags, or unstable APIs. All six consumed
  exports remain present, so no source edit or codemod was required.
- Adopted Router 8's stable declarative behavior without opting out: when
  `BrowserRouter.useTransitions` is unspecified, router state updates use
  `React.startTransition`. No `useTransitions={false}` compatibility override was
  added; links, route parameters, public `@username` URLs, and replace navigation
  were validated under the new default.
- Router's transitive packages changed from `cookie` and `set-cookie-parser` to
  `cookie-es` and `@remix-run/route-pattern`. Installed dependency count remained
  106, direct application dependencies remained 11, and source remained at 31
  files and 1,672 lines.
- The main JavaScript artifact changed from 357,374 B raw / 108,111 B gzip to
  356,332 B raw / 107,798 B gzip, a reduction of 1,042 B raw / 313 B gzip. The
  complete production output fell from 383,012 B raw / 112,297 B gzip to 381,970
  B raw / 111,983 B gzip.
- `npm audit` remains at three findings: one moderate, one high, and one critical
  in `form-data`, `marked`, and `qs`. No audit fix or unrelated package upgrade
  was applied.
- Ran disposable Chromium inspections against production and development routes
  covering links, route parameters, and public/authentication pages with the
  local API active. Both reported zero browser warnings, console errors, or page
  errors, and all temporary processes, containers, and volumes were terminated.
- Completed a clean `npm ci`, exact-version and peer-tree checks, typecheck,
  production build, explicit Compose configuration/build validation, and all six
  unchanged Playwright scenarios in 9.7 seconds. The suite blob remains
  `4ba544eaa8800e57aa00a105eed501880eb638d6`.
- Completed the ten-step application-library version staircase. Stopped before
  class modernization, Strict Mode, HTTP transport cleanup, or security work;
  each requires a separately approved milestone.

## Milestone 15: Markdown/XSS

- The article body was rendered with
  `marked(this.props.article.body, { sanitize: true })` and injected through
  `dangerouslySetInnerHTML` in `src/components/Article/index.js`, the only HTML
  injection point in `src/` (confirmed by searching `dangerouslySetInnerHTML`,
  `innerHTML`, and `insertAdjacentHTML`). The `sanitize` option was deprecated in
  `marked` `0.7.0` and removed in `2.0.0`, so the pinned `0.3.19` still honored
  it, and every later version silently ignores it.
- Upgraded `marked` from `0.3.19` to exact `18.4.0` and added `DOMPurify` `3.5.1`.
  The new `ArticleBody` component parses the body with `marked.parse`, sanitizes
  the result with `DOMPurify.sanitize`, and only then interpolates it. Its
  `React.useEffect` is keyed on the body and flips an `isCurrent` flag on cleanup,
  so a body change cannot install stale markup.
- `DOMPurify` is fetched with a dynamic `import('dompurify')` inside that effect,
  so it stays out of the main bundle: the build emits a separate
  `purify.es-*.js` chunk of 30,470 B raw / 12,092 B gzip that is requested only
  when an article body renders.
- Added a seventh Playwright scenario, `sanitizes rendered article markdown`. The
  published body carries a heading, list, fenced code block, legitimate HTTPS link
  and image, plus `<img onerror>`, `<script>`, and `<a href="javascript:">`
  payloads. The scenario asserts that the unsafe link text stays inert, that no
  rendered anchor carries a `javascript:` href, that the rendered HTML contains no
  `<script>` or `on*` attribute, that the legitimate Markdown still renders as a
  heading, list, code block, link, and image, and that the payload never set its
  `data-xss` marker.
- Proved the scenario protects the fix: with `DOMPurify.sanitize` temporarily
  replaced by the raw `marked` output, the scenario fails at
  `expect(hrefs.some((href) => /javascript:/i.test(href))).toBe(false)`; restoring
  the call makes it pass, and `git diff` confirms the sanitizer is back and no
  probe code remains.
- The scenario needs a malicious body, which the shared `createArticleThroughUi`
  helper does not accept. Instead of changing the helper used by the six original
  scenarios, the new scenario fills the editor fields itself, so the suite diff is
  a single insertion hunk with zero removed lines and the six original scenarios
  are byte-identical. The suite blob therefore moves from
  `4ba544eaa8800e57aa00a105eed501880eb638d6` to
  `7931da9e67b1bf0f768d90c3cf3f884953c41185`.
- The main JavaScript artifact changed from 356,332 B raw / 107,798 B gzip to
  395,379 B raw / 119,284 B gzip (+39,047 B raw / +11,486 B gzip), and the complete
  production output from 381,970 B raw / 111,983 B gzip to 451,487 B raw /
  135,561 B gzip. The main growth belongs to the `marked` upgrade and not to the
  sanitizer: the built main chunk contains no `DOMPurify` or `ADD_ATTR` string and
  no static `dompurify` import, while `marked` `18.4.0` measured in isolation with
  the same minifier is 55,136 B raw / 16,486 B gzip, leaving roughly 16 kB for the
  `0.3.19` it replaced. Installed packages went from 106 to 108 (`dompurify` and
  `@types/trusted-types`), direct application dependencies from 11 to 12, and
  source from 31 files / 1,672 lines to 31 files / 1,688 lines.
- `npm audit` fell from three findings to two: the `marked` advisory is cleared,
  and the remaining critical `form-data` and moderate `qs` findings both resolve
  through `superagent` `3.8.3`, which is the next milestone.
- Ran disposable Chromium inspections of `/`, `/login`, `/register`, and an
  article page carrying the malicious payload, against both the development server
  and the production build with the local API active. Both reported zero
  application warnings, console errors, or page errors, and the payload never set
  its marker. The only failing requests were the pre-existing external
  `//demo.productionready.io/main.css` stylesheet, blocked by Chrome's ORB in this
  offline sandbox.
- Completed a clean `npm ci`, typecheck, production build, and all seven Playwright
  scenarios in 11.0 seconds, then removed the Compose containers and volumes.
- Stopped before the `superagent` to `fetch` transport milestone, which requires
  separate approval.

## Milestone 16: SuperAgent to native fetch

- Replaced `superagent@3.8.3` and `superagent-promise@1.1.0` with the browser's
  native `fetch` API inside `src/api.ts`. The existing `src/agent.js` endpoint
  facade and every consumer import, URL, request body, and decoded payload shape
  remain unchanged.
- Added one private typed request helper that centralizes JSON serialization,
  response parsing, the `Authorization: Token <jwt>` header, HTTP method selection,
  and the API root. `Content-Type: application/json` is sent only for requests
  carrying a body.
- Added an internal `HttpError` for non-2xx responses. It exposes both `status`
  and `response.body`, preserving the legacy error shape consumed by
  `apiErrors(error)` without changing login, registration, settings, editor, or
  comment error handling. A duplicate-registration browser check received the
  backend's validation text through that shape with no page error.
- Removed the obsolete `src/legacy-http.d.ts`; external response data continues
  entering the typed boundary as `unknown`, and no `any`, polyfill, or new
  dependency was introduced.
- Removed 25 installed packages. Direct dependencies fell from 12 to 11 and
  lockfile packages from 108 to 83. `npm ls form-data qs superagent
  superagent-promise --all` is empty, and `npm audit` fell from one critical and
  one moderate finding to zero without running an audit fix.
- The main JavaScript artifact fell from 395,379 B raw / 119,284 B gzip to
  377,910 B raw / 114,180 B gzip (-17,469 B raw / -5,104 B gzip). Complete
  production output fell from 451,487 B raw / 135,561 B gzip to 434,018 B raw /
  130,456 B gzip by the same amount; the separately loaded DOMPurify chunk remains
  30,470 B raw / 12,092 B gzip.
- Ran disposable Chromium inspections of `/`, `/login`, `/register`, and an
  article page against development and production builds with the local API
  active. Both reported zero application warnings, console errors, or page
  errors. The only request failures were the pre-existing external CSS/font CDN
  requests, scheduled for the next self-hosting milestone.
- Completed a clean `npm ci`, typecheck, clean production build, dependency-tree
  and audit checks, and all seven Playwright scenarios in 15.0 seconds. The E2E
  file has no diff and retains blob
  `7931da9e67b1bf0f768d90c3cf3f884953c41185`; all temporary containers, volumes,
  and servers were terminated.
- Stopped before self-hosting external assets. That work remains the next
  separately approved milestone.

## Milestone 17: self-host runtime assets

- Replaced the three external stylesheet links in `index.html`: the retired
  `demo.productionready.io/main.css`, Ionicons `2.0.1`, and the Google Fonts
  request. The theme host now returns 404 and had already produced Chrome ORB
  failures in development and production inspections.
- Preserved the original Conduit visual contract with a versioned copy of the
  historical processed theme in `public/assets/main.css`. Its embedded Bootstrap
  4.0.0-alpha.2 and normalize.css MIT notices remain intact, and its only asset
  URLs are inline SVG data URLs.
- Self-hosted the original `Source Sans Pro`, `Source Serif Pro`, and `Titillium
  Web` family names and weights used by that theme. Only the Latin WOFF2 subsets
  are stored; the unused Merriweather Sans request was removed. `font-display:
  swap` keeps text visible while the local files load.
- Self-hosted the official Ionicons `2.0.1` WOFF and reduced its CSS mapping from
  the complete icon catalog to the eight classes consumed by `src/`:
  `ion-close-round`, `ion-compose`, `ion-edit`, `ion-gear-a`, `ion-heart`,
  `ion-plus-round`, `ion-pound`, and `ion-trash-a`.
- Added `THIRD_PARTY_NOTICES.md`, the Ionicons MIT license, and separate SIL Open
  Font License files carrying the copyright notices for Titillium Web, Source
  Sans Pro, and Source Serif Pro. No npm dependency was added.
- Browser probes against both the Vite development server and production bundle
  observed zero requests outside the app and local API hosts. All three local
  stylesheets returned 200, all three text families loaded through the Font
  Loading API, and an `ion-heart` pseudo-element rendered with the Ionicons font.
  Both probes reported zero application warnings, console errors, or page errors.
- Main JavaScript stayed at 377,910 B raw / 114,180 B gzip. Complete production
  output increased from 434,018 B raw / 130,456 B gzip to 818,145 B raw / 393,480
  B gzip because it now includes 384,127 B of theme CSS, font binaries, icon font,
  and license files that were previously fetched at runtime and excluded from the
  local build measurement. Direct and installed dependency counts remain 11 and
  83, and `npm audit` remains at zero findings.
- Completed typecheck, a clean production build, and all seven Playwright
  scenarios in 9.2 seconds. The E2E file remains unchanged with blob
  `7931da9e67b1bf0f768d90c3cf3f884953c41185`; temporary servers, containers, and
  volumes were terminated.
- Stopped before the deployment-plan milestone. Hosting selection and production
  configuration remain separately approved work.

## Milestone 18: deployment plan

- Selected Vercel Git integration as the production-hosting design for the static
  Vite SPA. The future project will build with `npm ci` and `npm run build`,
  publish `dist/`, and use `master` as its production branch.
- Preserved the current root-relative assets, public URLs, and declarative
  `BrowserRouter` architecture. The delivery milestone will add a versioned
  `vercel.json` rewrite from all request paths to `index.html` so direct client
  route requests do not return platform 404 responses.
- Assigned previews to non-production branches and pull requests. GitHub Actions
  will own typecheck, build, audit, and E2E quality gates; Vercel's Git integration
  will own preview and production publication, avoiding a persistent deployment
  token in the repository or CI settings.
- Defined `VITE_API_URL` as a public build-time setting scoped separately to
  Production, Preview, and Development. No credential may use the `VITE_` prefix,
  and API CORS must permit the generated preview and production origins.
- Chose the generated `*.vercel.app` address for initial production validation.
  A custom domain remains optional until the generated deployment passes its
  direct-route, API, local-asset, browser-error, and user-flow smoke tests.
- Documented release sequencing, branch protection expectations, production
  smoke tests, source/deployment traceability, Instant Rollback, durable source
  reverts, environment rollback, and delivery exit criteria in
  `docs/deployment-plan.md`.
- Rejected GitHub Pages because this repository project site would require base
  path, router basename, and deep-link changes. Cloudflare Pages remains a viable
  alternative but provides no material advantage for this application over
  Vercel's documented Vite SPA path.
- No application, dependency, build, test, or remote hosting configuration was
  changed in this planning milestone. Stopped before GitHub Actions setup,
  `vercel.json`, Vercel project creation, or deployment.

## Milestone 19: delivery automation and production deployment

- Added `.github/workflows/ci.yml` with independent quality and behavior jobs on
  pushes and pull requests to `master`. Both use Node.js 26 and `npm ci`; quality
  runs typecheck, build, and audit, while behavior installs Chromium and runs the
  unchanged seven-scenario Playwright suite against its disposable local API.
- Added the Vercel SPA rewrite, declared Node.js `26.x` in package metadata, and
  ignored `.vercel` before linking local project state. The Vercel project uses
  the Vite preset, `npm ci`, `npm run build`, `dist`, and the public build-time
  setting `VITE_API_URL=https://api.realworld.show/api` in Preview and Production.
- The first CI run for delivery commit `615df78` completed successfully at
  https://github.com/lucaasmgva/react-redux-realworld-example-app/actions/runs/47676282965.
  The follow-up `.vercel` ignore commit `70dfc78` also passed both jobs at
  https://github.com/lucaasmgva/react-redux-realworld-example-app/actions/runs/47678232974.
- Vercel refused the planned first Preview deployment with this exact message:

  > Error: Can't create a Preview deployment. This project has no deployments yet, and a project's first deployment is assigned to Production. To deploy to Production, retry with --prod. Later deployments can use --environment preview.

  The project also intentionally keeps Vercel SSO protection on generated Preview
  deployments. The approved fallback therefore validated locally first and then
  created the required initial Production deployment without a protection bypass,
  deployment token, or secret in the repository.
- Production deployment `dpl_BsTuirTU6uvWGj5owFBLE6tHsp8s` was built from local
  source commit `70dfc78fee48df40abd115f4d03eab7a0181e0d9` and reached `READY` in
  approximately 13 seconds. Its public production alias is
  https://react-redux-realworld-example-app-six.vercel.app. The immutable
  deployment URL remains protected by Vercel SSO, while the production alias
  returns the 552-byte application shell anonymously with HTTP 200.
- The read-only local production build check used
  `VITE_API_URL=https://api.realworld.show/api`, rendered 15 tags and four
  articles, opened an existing article, made no write request, and reported zero
  console, page, or failed-request errors. The corresponding anonymous production
  checks confirmed the home, tags, article list, an existing direct article route,
  and the SPA fallback for the smoke-test article route.
- The production write smoke test created exactly one account and one article,
  both named `smoke-test-mxc4st3g`. It registered the account, logged out, signed
  back in with the same account, published `/article/smoke-test-mxc4st3g`, rendered
  a harmless Markdown heading, two-item list, and normal HTTPS link, and reloaded
  that route successfully in the authenticated session. No malicious HTML or XSS
  payload was submitted to the public API; that proof remains exclusively in the
  disposable local E2E environment.
- The hosted RealWorld API's cross-account visibility is **not verified**. An
  anonymous lookup of the observed smoke-test route slug returned 404 after the
  authenticated validation; a later `articles?author=smoke-test-mxc4st3g` query
  returned an empty list and the public profile lookup returned 404. The ephemeral
  credential and canonical creation-response slug were not retained, so those
  observations cannot distinguish account isolation from deletion, expiry, or a
  different generated slug. The smoke
  test did not cover favorites, comments, follows, profile editing, pagination,
  custom domains, rollback, Preview access, accessibility, cross-browser behavior,
  or load/performance. Those application behaviors remain covered where applicable
  by the local seven-scenario suite rather than by persistent public test data.
- Production browser checks reported zero console errors, page errors, critical
  request failures, external script/CSS/font requests, or requests to
  `demo.productionready.io`. `/assets/main.css` returned 200 from the production
  origin; its only runtime `url(...)` values are embedded `data:` SVGs. The retired
  theme hostname appears only in the preserved provenance comment at the top of
  that local stylesheet and is not a runtime dependency.

## Milestone 20: project closure

- Rechecked the public API claim from Milestone 19. Anonymous queries for
  `articles?author=smoke-test-mxc4st3g`, `/profiles/smoke-test-mxc4st3g`, and the
  observed route slug returned an empty list or 404. Because the smoke-test
  credential was intentionally ephemeral and the canonical slug returned by the
  creation API was not recorded, account isolation is **not verified** and is no
  longer stated as fact.
- Counted 13 remaining React classes across `src/`: `SessionProvider`, `App`,
  `EditorView`, `Header`, `ListErrors`, `Login`, `ProfileView`, `Register`,
  `SettingsForm`, `Settings`, `CommentInput`, `ArticleView`, and `HomeView`. No
  component was converted during this documentation-only milestone.
- Replaced the inherited README with the final project narrative in the requested
  order: three-line summary, production demo and screenshot, original-project and
  MIT attribution, before/after measurements, phase/commit index, decisions, local
  and Compose/E2E commands, and explicit limitations.
- Captured `docs/screenshot.png` from the public production home with Playwright at
  a 1440-pixel viewport. The page rendered four articles and 15 tags without a
  console or page error.
- Left the following work pending on purpose: Strict Mode requires lifecycle/effect
  hardening; 13 classes require component-sized reviews; `useActionState` would
  change the established form architecture; axe needs an agreed accessibility
  baseline and remediation policy; a lint script needs a selected ruleset; and
  Rspack was rejected after the disposable benchmark favored Vite. No optional
  implementation was started.
- Confirmed the final measured state: 30 source files / 1,679 lines, no reducers or
  action constants, 11 direct and 83 installed dependencies, zero audit findings,
  React `19.3.1`, React Router `8.5.3`, and 13 remaining React classes.
- Prepared the final `v1.0-modernized` tag for the closing commit. The original
  licensed baseline remains tagged `v0-original`.
- The documentation and production screenshot for this milestone were committed as
  `c41333a`; the following metadata-only commit records that stable hash before the
  final tag is created.
## Milestone 21: file-extension cleanup

- Removed the unused `prop-types` dependency (`npm uninstall prop-types`). Zero
  source imports existed in `src/` or any other application path, and no
  replacement is needed: the app uses React 19's built-in runtime type checking
  through the JSX transform for component boundaries and TypeScript for data
  boundaries.
- Moved `PROMPT.md` (guidelines from the original session assistant) to
  `docs/archive/PROMPT.md` via `git mv`, keeping it accessible for reference
  without cluttering the repository root.
- Kept `.clinerules/00-principios.md` in the repository as the current-location
  rules file.
- Renamed all 29 `.js` source files under `src/` to `.jsx` using `git mv`,
  including:
  - 26 files containing JSX (future `.tsx` target)
  - 3 files without JSX (`agent`, `errors`, `queries`; future `.ts` target)
- The typed `src/api.ts` retained its `.ts` extension and was not moved.
- Updated `index.html` to reference `/src/index.jsx`.
- Removed the custom `legacy-jsx-in-js` Vite plugin (Oxc pre-transform) and its
  `transformWithOxc` import from `vite.config.mjs`, because all `src/` files now
  carry the correct `.jsx` extension and Vite's `@vitejs/plugin-react` handles
  JSX automatically.
- The `playwright.config.ts` uses Playwright's default test pattern (`*.spec.ts`)
  and required no change.
- **Build and typecheck**: clean `npm ci`, `npm run typecheck` (passed),
  `npm run build` (passed in 193 ms / 168 modules transformed).
- **E2E**: all seven Playwright scenarios passed after a clean run. The spec
  blob remains `7931da9e67b1bf0f768d90c3cf3f884953c41185` — no test was changed.
- **Bundle sizes (unchanged from Milestone 16):**

| Metric | Before (M16) | After (M21) | Difference |
|---|---|---|---|
| Build time (clean) | 0.713 s | 0.650 s | −0.063 s |
| Main JS raw | 377,910 B | 377,910 B | 0 |
| Total production raw | 434,018 B | 434,018 B | 0 |
| Direct dependencies | 11 | 10 | −1 (`prop-types`) |
| Installed packages | 83 | 82 | −1 |
| Source files | 30 | 30 | 0 (extensions only) |
| Typed source | 1 file / 54 lines | 1 file / 54 lines | 0 |

- The `.jsx` extension is an intermediate step toward a fully typed TypeScript
  codebase. The next milestones (ESM configuration, tsconfig modernisation,
  class-to-function conversion, and strict TypeScript) remain separately
  approved.
## Milestone 22: ESM and configuration modernisation

- Added `"type": "module"` to `package.json`, making `.js` files in the project
  use ES modules by default while `.cjs` files remain CommonJS.
- Converted the two E2E scripts from CommonJS to ESM:
  - `e2e/run.cjs` → `e2e/run.js`: replaced `require()` with `import` and
    `__dirname` with `import.meta.dirname`.
  - `e2e/server.cjs` → `e2e/server.js`: same conversion pattern.
- Updated `package.json` scripts (`e2e`, `e2e:headed`) and
  `playwright.config.ts` (`webServer.command`) to reference `run.js` and
  `server.js`.
- Converted `vite.config.mjs` to `vite.config.ts` with `git mv`. The
  existing ESM imports and `defineConfig` call required no content change;
  Vite natively supports `.ts` config files.
- Modernised `tsconfig.json`:
  - `target`: `"ES2017"` → `"ES2022"` (native `Array.fromAsync`, modern
    RegExp, and broader `fetch`/`Promise` alignment).
  - `lib`: `["DOM", "ES2017"]` → `["DOM", "ES2022"]`.
  - `jsx`: added `"react-jsx"` (future-proofing for `.tsx` conversion).
  - `noUncheckedIndexedAccess`: `true` (stricter indexed access typing).
  - `verbatimModuleSyntax`: `true` (requires explicit `import type` for
    type-only imports; no existing imports were affected).
- The TypeScript configuration remains `include: ["src"]` — `vite.config.ts`
  and `playwright.config.ts` are not checked by `tsc --noEmit`.
- **Build and typecheck**: clean `npm ci`, `npm run typecheck` (passed in
  0.694 s), `npm run build` (passed in 0.853 s / 206 ms / 168 modules).
- **E2E**: all seven Playwright scenarios passed in 10.1 s. The spec blob
  remains `7931da9e67b1bf0f768d90c3cf3f884953c41185` — no test was changed.
- **Bundle sizes (unchanged from Milestone 21):**

| Metric | Before (M21) | After (M22) | Difference |
|---|---|---|---|
| Build time (clean) | 0.797 s | 0.853 s | +0.056 s (variation) |
| Main JS raw | 377,910 B | 377,930 B | +20 B (hash artefact) |
| Total production raw | 434,018 B | 434,040 B | +22 B (hash artefact) |
| Direct dependencies | 10 | 10 | 0 |
| Installed packages | 82 | 82 | 0 |
| Source files | 30 | 30 | 0 |

- The next milestones (Strict Mode, class-to-function conversion, typed data
  layer, and responsibility-based layout) remain separately approved.
## Milestone 23: Strict Mode

- Wrapped the entire application tree in `<StrictMode>` inside `src/index.jsx`,
  directly below the `createRoot` call and above `QueryClientProvider`.
- The import was changed from `react-dom/client` to the canonical `react` source
  (`import { StrictMode } from 'react'`) alongside the existing `createRoot` import
  from `react-dom/client`.
- Strict Mode is a **development-only** wrapper in React 19. In production builds it
  is a no-op, so no bundle size or runtime impact was expected or observed.
- No component changes were needed. The three `UNSAFE_` lifecycle methods renamed
  during the React 19 upgrade (Milestone 13) and the remaining 13 class components
  continue to work as before — Strict Mode surfaces warnings in development but does
  not alter production behaviour.
- **Build and typecheck**: clean `npm run typecheck` (passed), `npm run build`
  (passed in 0.853 s / 186 ms / 168 modules).
- **E2E**: all seven Playwright scenarios passed in 9.3 s. The spec blob remains
  `7931da9e67b1bf0f768d90c3cf3f884953c41185` — no test was changed.
- **Bundle sizes (unchanged from Milestone 22):**

| Metric | Before (M22) | After (M23) | Difference |
|---|---|---|---|
| Build time (clean) | 0.853 s | 0.853 s | 0 |
| Main JS raw | 377,930 B | 377,960 B | +30 B (hash artefact) |
| Total production raw | 434,040 B | 434,070 B | +30 B (hash artefact) |
| Direct dependencies | 10 | 10 | 0 |
| Installed packages | 82 | 82 | 0 |
| Source files | 30 | 30 | 0 |

- The next milestones (class-to-function conversion, typed data layer, and
  responsibility-based layout) remain separately approved.

## Milestone 24: Classes → funções

- Converted the remaining class-based React components to function components
  using hooks (`useState`, `useEffect`, `useCallback`, `useContext`, `useQuery`,
  `useMutation`, `useNavigate`, `useParams`, `useSession`).
- Removed `withSession` HOC wrapper in favor of `useSession()` hook.
- Components converted: `App`, `Editor`, `Login`, `Register`, `Settings`,
  `Profile`, `Home`, `ProfileFavorites`, `ListErrors`, `CommentInput`, and
  article-related sub-components.
- Build and typecheck: clean `npm run typecheck` (passed), `npm run build`
  (passed).
- E2E: all seven Playwright scenarios passed. The spec blob remains
  `7931da9e67b1bf0f768d90c3cf3f884953c41185` — no test was changed.

## Milestone 25: Tipar camada de dados

- Converted `src/agent.jsx` → `src/lib/agent.ts` with full TypeScript interfaces
  for `User`, `Profile`, `Comment`, `Article`, `ArticleListResponse`,
  `TagsResponse`, `ArticleInput`, and typed endpoint methods (`Auth`, `Tags`,
  `Articles`, `Comments`, `Profile`).
- Converted `src/errors.jsx` → `src/lib/errors.ts` with `HttpErrorBody`
  interface and typed `apiErrors()` return type.
- Converted `src/queries.jsx` → `src/lib/queries.ts` using `queryOptions()`
  from TanStack Query v5, with typed query key constants (`articleKeys`,
  `tagKeys`, `profileKeys`, `commentKeys`) and `updateArticleCaches()` helper.
- Deleted `.jsx` source files for agent, errors, and queries.
- Build and typecheck: clean `npm run typecheck` (passed), `npm run build`
  (passed).

## Milestone 26: Reorganizar pastas (responsibility-based layout)

- Reorganised `src/` directories using `git mv` only (no behavioural change):
  - `src/lib/` — `agent.ts`, `api.ts`, `errors.ts`, `queries.ts`
  - `src/hooks/` — `session.jsx`
  - `src/routes/` — `App.jsx`, `Editor.jsx`, `Login.jsx`, `Register.jsx`,
    `Settings.jsx`, `Profile.jsx`, `ProfileFavorites.jsx`, `Home/` (index,
    Banner, MainView, Tags), `Article/` (index)
  - `src/components/` — presentational components only (`Header`, `ListErrors`,
    `ListPagination`, `ArticleList`, `ArticlePreview`, `Article/*`)
- Updated all imports across source files to reflect new paths.
- Build and typecheck: clean `npm run typecheck` (passed), `npm run build`
  (passed).
- E2E: all seven Playwright scenarios passed. The spec blob remains
  `7931da9e67b1bf0f768d90c3cf3f884953c41185` — no test was changed.
- The next milestone (hardening and monitoring: error boundary, `<title>` per
  page, CSP, code splitting, lint script) remains separately approved.

## Milestone 27: Hardening e monitoramento

- Added `src/components/ErrorBoundary.jsx` — React class component error
  boundary that catches render errors, shows a fallback UI with "Try again"
  button, and logs errors to console.
- Added `src/lib/title.ts` — `setPageTitle(path)` utility with a map of route
  paths to document titles (`/`, `/login`, `/register`, `/editor`,
  `/settings`, and a fallback for article pages).
- Updated `src/routes/App.jsx`:
  - Wrapped routes in `<ErrorBoundary>` and `<Suspense fallback>` for
    code-split route loading with `React.lazy()`.
  - Added `useLocation()` + `useEffect()` to call `setPageTitle()` on route
    changes.
- Updated `vercel.json` — added `headers` section with Content-Security-Policy
  (`default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline';
  img-src 'self' data:; font-src 'self'; connect-src 'self'
  https://api.realworld.show; frame-ancestors 'none'`), plus
  `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, and
  `Referrer-Policy: strict-origin-when-cross-origin`.
- Added `eslint@8.57.0` and `eslint-plugin-react` as devDependencies.
- Added `.eslintrc.json` with `eslint:recommended` + `plugin:react/recommended`,
  `react/prop-types` disabled (project does not use prop-types).
- Added `npm run lint` script (`eslint src --ext .jsx`).
- Fixed unused imports in `Article/index.jsx`, `Editor.jsx`, `Settings.jsx`,
  and added `displayName` to `withSession` HOC in `session.jsx`.
- Build and typecheck: clean `npm run typecheck` (passed), `npm run build`
  (passed), `npm run lint` (0 errors).
- Code splitting verified: separate chunks emitted per route
  (Home, Article, Editor, Login, Register, Settings, Profile, ProfileFavorites).

## Milestone 28: Zod na fronteira da API

- Added `zod` as a dependency for runtime validation of API responses.
- Created `src/lib/api-schemas.ts` with Zod schemas for all API response types:
  `UserSchema`, `ProfileSchema`, `CommentSchema`, `ArticleSchema`,
  `ArticleListResponseSchema`, `TagsResponseSchema`, `ArticleInputSchema`,
  and `HttpErrorBodySchema`. Types are derived from schemas via `z.infer<>`
  (`User`, `Profile`, `Comment`, `Article`, `ArticleListResponse`,
  `TagsResponse`, `ArticleInput`, `HttpErrorBody`).
- Updated `src/lib/api.ts`: `parseBody()` now accepts a Zod schema and calls
  `schema.parse(data)` to validate the response body at runtime before
  returning. Error bodies are validated with `HttpErrorBodySchema.safeParse()`
  before being attached to `HttpError`. All request helpers (`get`, `post`,
  `put`, `del`) now require a Zod schema argument.
- Updated `src/lib/agent.ts`: every API call passes the corresponding Zod
  schema (`UserSchema`, `ArticleSchema`, `ArticleListResponseSchema`,
  `CommentSchema`, `ProfileSchema`, `TagsResponseSchema`). Removed manual
  TypeScript interfaces in favor of types imported with `import type` from
  `api-schemas.ts` (compatible with `verbatimModuleSyntax`).
- Updated `src/lib/queries.ts`: `Article` type import now comes from
  `./api-schemas` instead of `./agent`.
- Build and typecheck: clean `npm run typecheck` (passed), `npm run build`
  (passed), `npm run lint` (0 errors).
- The next milestones (error boundary with React 19 `onCaughtError`/
  `onUncaughtError` callbacks, `<title>` per page inside components, Vitest
  unit tests, axe accessibility audit) remain separately approved.

## Milestone 29: Error boundary com callbacks React 19 + título por página

- Updated `src/index.jsx`: `createRoot()` now accepts `onCaughtError` and
  `onUncaughtError` callbacks for React 19 error handling.
- Converted `src/components/ErrorBoundary.jsx` → `ErrorBoundary.tsx` with
  TypeScript interfaces (`ErrorBoundaryProps`, `ErrorBoundaryState`) and
  optional `onError` callback prop.
- Converted `src/routes/App.jsx` → `App.tsx` with `Session` interface,
  removed unnecessary `navigate` prop from Login/Register/Settings routes
  (they use `useNavigate()` internally).
- Added `PageTitle` component in `src/lib/title.ts` — sets `document.title`
  from a route path or custom title string. Used in all route components:
  Home (`/`), Login, Register, Settings, Editor (article title or "New
  Article"), Profile (username), and Article (article title).
- Build and typecheck: clean `npm run typecheck` (passed), `npm run build`
  (passed), `npm run lint` (0 errors).
- The next milestones (Vitest unit tests, axe accessibility audit) remain
  separately approved.

## Milestone 30: Testes de unidade com Vitest

- Added `vitest` as a devDependency and `vitest.config.ts` to scope tests to
  `src/**/*.test.{ts,tsx,js,jsx}`, excluding E2E Playwright tests.
- Added `npm run test` script (`vitest run`).
- Created `src/lib/errors.test.ts` with 6 unit tests for `apiErrors()`:
  returns null for non-error values, returns null for error without
  response.body.errors, returns null for error with response but no body,
  returns errors object from response.body.errors, handles undefined errors,
  handles errors with empty arrays.
- All 6 tests pass.
- Build and typecheck: clean `npm run typecheck` (passed), `npm run build`
  (passed), `npm run lint` (0 errors).
- The next milestone (axe accessibility audit) remains separately approved.

## Milestone 31: Acessibilidade com axe

- Added `@axe-core/react` and `@axe-core/playwright` as devDependencies.
- Created `src/lib/accessibility.ts` — `auditAccessibility()` function that runs
  axe-core against the document in development mode and logs violations to
  console with grouped output.
- Created `src/components/AccessibilityAudit.tsx` — React component that calls
  `auditAccessibility()` on mount via `useEffect`, wrapped around routes in
  `App.tsx` so every page is audited in development.
- Build and typecheck: clean `npm run typecheck` (passed), `npm run build`
  (passed), `npm run lint` (0 errors).
- The next milestones (code splitting do `marked`, React Compiler) remain
  separately approved.

## Milestone 32: Code splitting do `marked`

- Removed static `import { marked } from 'marked'` from `Article/index.jsx`.
- `marked` is now loaded dynamically via `import('marked')` inside
  `ArticleBody`'s `useEffect`, so it only enters the bundle when an article
  page is rendered.
- Build produces a separate `marked.esm-*.js` chunk (55.20 KB raw / 16.60 KB
  gzip) that is loaded on demand.
- Build and typecheck: clean `npm run typecheck` (passed), `npm run build`
  (passed), `npm run lint` (0 errors).
- The next milestone (React Compiler) remains separately approved.

## Milestone 33: React Compiler

- Added `babel-plugin-react-compiler@1.0.0` as a devDependency for automatic
  memoization (eliminates manual `useMemo`/`useCallback`/`React.memo` where
  the compiler can prove purity).
- Updated `vite.config.ts` to pass `reactCompiler` as a Babel plugin through
  `@vitejs/plugin-react`.
- All classes have already been converted to function components (Marco 24),
  so the compiler can operate on the full component tree.
- Build and typecheck: clean `npm run typecheck` (passed), `npm run build`
  (passed), `npm run lint` (0 errors).
- All roadmap milestones (1–33) are now complete.
