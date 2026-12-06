# Compatibility matrix

This document is the approval gate between the typed API milestone and any
application-library migration. It records package metadata and official upgrade
guidance checked on December 5, 2026. No package was changed while producing
this matrix.

**Status:** staircase steps 1–7 were completed after separate approvals. The
inventory below remains the pre-migration evidence used for those decisions;
the automatic JSX runtime is the next proposed boundary.

## Method

- Current installed versions come from `npm ls --depth=0`.
- Compatibility ranges and engine requirements come from
  `npm view <package>@<version> peerDependencies engines deprecated`.
- Major-version API changes come from the official React, React Router,
  React Redux, Redux, TanStack Query, and package release documentation listed
  under [Sources](#sources).
- A package with no React peer dependency is marked **independent**. This means
  npm does not constrain its React version; it does not promise that every
  historical API remains suitable for the final application.
- “Current” means the stable npm release observed on December 5, 2026, not an
  unbounded instruction to install a future release.

## Application compatibility

| Dependency | Installed | React compatibility from npm | Candidate or disposition | API and migration impact |
| --- | ---: | --- | --- | --- |
| `react` | `16.14.0` | Core package | `17.0.2`, then `18.3.1`, then `19.3.1` | React 18 replaces `ReactDOM.render` with `createRoot`. React 19 requires the modern JSX transform and recommends passing through 18.3 first for deprecation warnings. |
| `react-dom` | `16.14.0` | Requires exactly compatible React majors | Move in lockstep with React | The app has one `ReactDOM.render` call. It must move to `react-dom/client` and `createRoot` in the React 18 step, before React 19 removes the legacy API. |
| `react-redux` | `5.1.2` | `react ^0.14 || ^15 || ^16`; `redux ^2 || ^3 || ^4 prerelease` | Remove; do not upgrade | It is the direct React-version blocker. v6 accepts React `^16.4`, v7 accepts `^16.8.3 || ^17 || ^18`, v8 accepts React/DOM `^16.8 || ^17 || ^18`, and current v9 requires React `^18 || ^19` plus Redux 5. Upgrading it would preserve a store the roadmap intends to remove. |
| `react-router` | `4.3.1` | `react >=15` | `5.3.4` → `6.30.3` → `7.18.7` → `8.5.3` | v5.1 is the official bridge to element children and hooks. v6 requires React `>=16.8`, changes `Switch` to `Routes`, `component` to `element`, and imperative history usage to navigation APIs. v7 requires React/DOM `>=18` and Node `>=20`. v8 requires React/DOM `>=19.2.7` and Node `>=22.22`. |
| `react-router-dom` | `4.3.1` | `react >=15` | `5.3.4` → `6.30.3`, then remove with Router 7 | The official v7 migration guide simplifies the package boundary to `react-router`. Router 8 also has no `react-router-dom`; DOM-only APIs come from `react-router/dom`. |
| `react-router-redux` | `5.0.0-alpha.8` | `react >=15`; no upper bound declared | Remove with Redux | The app depends on `ConnectedRouter`, `routerMiddleware`, `routerReducer`, and Redux `push`. React Redux v6 explicitly warns that libraries reading the store through legacy context can break. Removing this bridge before React and Router upgrades avoids that compatibility trap. |
| `redux` | `3.7.2` | Independent | Remove | The app uses legacy `createStore`, eight application reducers, nine total slices, and 36 action constants. Modern Redux recommends Redux Toolkit, but the project goal is no global store, so an intermediate Redux modernization adds work without advancing the target architecture. |
| `redux-devtools-extension` | `2.13.9` | `redux ^3.1 || ^4`; deprecated package name | Remove with Redux | The maintained package is `@redux-devtools/extension`, but replacing it is unnecessary when the store is being removed. |
| `redux-logger` | `3.0.6` | Independent | Remove with Redux | It is only installed in the development middleware chain and has no role after store removal. |
| `@tanstack/react-query` | Not installed | v4.44: React/DOM `^16.8 || ^17 || ^18 || ^19`; v5.108: React `^18 || ^19` | Add exact `4.44.0` for Redux removal; move to `5.108.6` after React 18 | v4 is the only current bridge that supports React 16.14. v5 cannot be introduced until React 18 and changes hooks to the single-object signature, removes query callbacks, renames cache options, and changes loading state terminology. |
| `history` | `4.10.1` | Independent | Remove when `react-router-redux` is removed | It currently exists to create the custom history consumed by `ConnectedRouter` and Redux middleware. A declarative `BrowserRouter` owns history internally, so upgrading to history 5 separately would add an unnecessary axis. |
| `prop-types` | `15.8.1` | Independent | Keep until class-to-function migration proves it unused | React 19 no longer runs `propTypes` checks for function components. The current app does not need a standalone upgrade; removal belongs with component modernization, not the version staircase. |
| `marked` | `0.3.19` | Independent | Keep until the security milestone, then reassess with DOMPurify | The app uses the obsolete `sanitize: true` option. Current Marked is `18.4.0`, requires Node `>=20`, and does not replace output sanitization. Upgrading it alone would mix rendering and security behavior before the dedicated DOMPurify milestone. |
| `superagent` | `3.8.3` | Independent; deprecated | Keep during state/version work; replace with native `fetch` in a separate API cleanup | Current SuperAgent is `10.4.2`. The existing package is deprecated, but changing transport while removing Redux would violate the one-axis rule. `src/api.ts` already isolates the future replacement. |
| `superagent-promise` | `1.1.0` | Independent | Remove with SuperAgent | It only adapts the legacy SuperAgent request to promises; native `fetch` makes it unnecessary. |

## Tooling and test compatibility

| Dependency | Installed | Compatibility | Disposition |
| --- | ---: | --- | --- |
| `vite` | `8.4.1` | Node `^20.19 || >=22.12`; no React peer | Keep. The current Node `26.14.0` satisfies the engine. |
| `@vitejs/plugin-react` | `6.3.1` | Vite `^8`; Node `^20.19 || >=22.12`; no React peer | Keep. Change its JSX runtime from classic to automatic immediately before React 19. |
| `typescript` | `7.0.2` | Node `>=16.20`; no React peer | Keep. React component typing will require React type packages only when JSX files are migrated to TypeScript. |
| `@playwright/test` | `1.65.2` | Node `>=20`; no React peer | Keep as the unchanged behavior contract. |

## Source impact inventory

The package ranges alone do not describe the work required by the API changes.
The current source contains:

- 15 `connect(...)` wrappers;
- eight application reducers, nine store slices, and 36 action constants;
- seven `componentWillMount` and three `componentWillReceiveProps` methods;
- one `ReactDOM.render` root;
- one `ConnectedRouter`, one router middleware, one router reducer, and one
  Redux navigation dispatch;
- ten routes using the v4 `component` prop and two `Switch` elements; and
- one server-Markdown rendering path using Marked's obsolete `sanitize` option.

Router 6 no longer injects `match`, `history`, and `location` through the v4
`component` API. Because classes are intentionally converted later, the Router
6 step should use small function adapters around the remaining class route
components. Those adapters can call `useParams` and `useNavigate` without
prematurely rewriting component internals.

## Proposed staircase for approval

Each numbered item is a separate validation and commit boundary. Every boundary
keeps `e2e/conduit.spec.ts` unchanged and runs clean install, typecheck, build,
and all six scenarios.

1. **State:** replace Redux server-state caching with exact TanStack Query
   `4.44.0`; move the logged-in user to React context; remove `react-redux`,
   `redux`, `react-router-redux`, `redux-devtools-extension`, `redux-logger`, and
   the direct `history` dependency. Keep React `16.14.0` and Router `4.3.1`.
2. **Router major:** Router `4.3.1 → 5.3.4`. Adopt the v5.1-compatible element
   child form and router hooks where adapters need them; keep behavior stable.
3. **Router major:** Router `5.3.4 → 6.30.3`. Replace `Switch`/`component` APIs,
   use route adapters for classes, and keep declarative browser routing.
4. **React major:** React/DOM `16.14.0 → 17.0.2`. No root API change yet.
5. **React major:** React/DOM `17.0.2 → 18.3.1`. Replace `ReactDOM.render` with
   `createRoot`; treat Strict Mode adoption as a separate decision because the
   legacy lifecycle methods can expose duplicate side effects in development.
6. **State-library major:** TanStack Query `4.44.0 → 5.108.6`, using its codemod
   only as a starting point and validating every query and mutation behavior.
7. **Router major:** Router `6.30.3 → 7.18.7`. Enable and validate stable v7
   future behavior first, then use the `react-router` package/imports. Node 26
   already satisfies the Node 20 minimum.
8. **Tooling:** switch Vite's React/Oxc configuration from the classic JSX
   runtime to the automatic runtime while still on React 18.3.
9. **React major:** React/DOM `18.3.1 → 19.3.1`. Run the official migration
   codemods as reviewable input, not as an unchecked bulk edit.
10. **Router major:** Router `7.18.7 → 8.5.3`. Keep the app in declarative SPA
    mode and move any DOM-only imports to `react-router/dom` if introduced before
    this step. React 19.3.1 and Node 26 satisfy the published minimums.

Steps 1–7 are complete. Step 8, switching Vite and Oxc to the automatic JSX
runtime, is the next executable milestone only after separate approval. Steps
9–10 remain gated by the preceding step's unchanged behavior contract.

## Rejected orders

- **React 16 directly to React 19:** blocked by React Redux 5's React 16 peer,
  the removed `ReactDOM.render` API, and React 19's modern JSX requirement.
- **Router 4 directly to current Router 8:** blocked by Router 8's React
  `>=19.2.7` peer and by multiple intervening route API changes.
- **TanStack Query 5 during Redux removal:** blocked by its React `^18 || ^19`
  peer while the state milestone deliberately keeps React 16.14.
- **Upgrade React Redux before removing Redux:** technically possible through
  intermediate majors, but it changes subscription/context behavior and spends
  migration effort on architecture scheduled for deletion.
- **Upgrade history independently:** unnecessary after replacing
  `ConnectedRouter` with declarative browser routing.
- **Upgrade Marked as part of the version staircase:** it would change Markdown
  behavior before the dedicated sanitization milestone and still would not
  replace DOMPurify.

## Sources

- npm package metadata captured with the commands in [Method](#method).
- React 18 upgrade guide: `https://react.dev/blog/2022/03/08/react-18-upgrade-guide`
- React 19 upgrade guide: `https://react.dev/blog/2024/04/25/react-19-upgrade-guide`
- React Router v4/v5 to v6 guide:
  `https://reactrouter.com/6.30.3/upgrading/v5.md`
- React Router v6 to v7 guide:
  `https://reactrouter.com/7.18.7/upgrading/v6`
- React Router v7 to v8 guide:
  `https://reactrouter.com/8.5.3/upgrading/v7`
- TanStack Query v4 migration guide:
  `https://tanstack.com/query/v4/docs/framework/react/guides/migrating-to-react-query-4`
- TanStack Query v5 migration guide:
  `https://tanstack.com/query/latest/docs/framework/react/guides/migrating-to-v5`
- React Redux v6 release notes:
  `https://github.com/reduxjs/react-redux/releases/tag/v6.0.0`
- Modern Redux migration guidance:
  `https://redux.js.org/usage/migrating-to-modern-redux`