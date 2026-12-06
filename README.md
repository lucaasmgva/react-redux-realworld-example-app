# ![React + Redux Example App](project-logo.png)

This fork documents an incremental migration of the original React and Redux
Conduit application to a modern stack. The application behavior is the
specification: the Playwright suite added in the first milestone must continue
to pass unchanged throughout the migration.

Migration measurements and phase notes are recorded in
[`docs/migration-log.md`](docs/migration-log.md). The dependency evidence and
proposed version staircase are recorded in
[`docs/compat-matrix.md`](docs/compat-matrix.md). The production design and
operational checklist are recorded in
[`docs/deployment-plan.md`](docs/deployment-plan.md).

[![RealWorld Frontend](https://img.shields.io/badge/realworld-frontend-%23783578.svg)](http://realworld.io)

> ### React + Redux codebase containing real world examples (CRUD, auth, advanced patterns, etc) that adheres to the [RealWorld](https://github.com/gothinkster/realworld-example-apps) spec and API.

<a href="https://stackblitz.com/edit/react-redux-realworld" target="_blank"><img width="187" src="https://github.com/gothinkster/realworld/blob/master/media/edit_on_blitz.png?raw=true" /></a>&nbsp;&nbsp;<a href="https://thinkster.io/tutorials/build-a-real-world-react-redux-application" target="_blank"><img width="384" src="https://raw.githubusercontent.com/gothinkster/realworld/master/media/learn-btn-hr.png" /></a>

### [Demo](https://react-redux.realworld.io)&nbsp;&nbsp;&nbsp;&nbsp;[RealWorld](https://github.com/gothinkster/realworld)

Originally created for this [GH issue](https://github.com/reactjs/redux/issues/1353). The codebase is now feature complete; please submit bug fixes via pull requests & feedback via issues.

We also have notes in [**our wiki**](https://github.com/gothinkster/react-redux-realworld-example-app/wiki) about how the various patterns used in this codebase and how they work (thanks [@thejmazz](https://github.com/thejmazz)!)


## Getting started

You can view a live demo over at https://react-redux.realworld.io/

To get the frontend running locally:

- Clone this repo
- `npm ci` to install the locked dependencies
- `npm start` to start Vite on port 4100
- `npm run typecheck` to check the migrated TypeScript files
- `npm run build` to create the production bundle in `dist/`

The local web server keeps the original port 4100 to avoid conflicts with
backends that commonly use port 3000. Local environment overrides belong in
`.env.local`, which is ignored by Git.

### Making requests to the backend API

The default public API is `https://api.realworld.show/api`. Override it through
`VITE_API_URL`; see `.env.example`.

The source code for the backend server (available for Node, Rails and Django) can be found in the [main RealWorld repo](https://github.com/gothinkster/realworld).

For example:

```dotenv
VITE_API_URL=http://localhost:3000/api
```

### Behavior tests

The behavior suite runs against a clean local RealWorld backend. It requires
Docker Desktop with Linux containers. Install Chromium once, then run:

```bash
npx playwright install chromium
npm run e2e
```

The command builds a pinned Django Ninja RealWorld backend, starts it with a
pinned PostgreSQL 18 image, creates the author required by the follow scenario,
builds the frontend with `VITE_API_URL=http://127.0.0.1:8000/api`,
and serves the production bundle on port 4100. It removes the containers and
database volume after the run, including after a failure.

### Continuous integration and deployment

GitHub Actions runs typecheck, production build, audit, and the unchanged
Playwright behavior suite on pull requests and pushes to `master`. The workflow
uses Node.js 26 and requires Docker on its Ubuntu runner for the local RealWorld
API used by the E2E suite.

The application is configured as a Vercel Vite SPA. `vercel.json` returns
`index.html` for direct `BrowserRouter` route requests; Vercel should publish
`dist/` after `npm run build` and set `VITE_API_URL` as a public build-time
variable. Deployment setup, smoke tests, and rollback are documented in
[`docs/deployment-plan.md`](docs/deployment-plan.md).

The production demo is available at
https://react-redux-realworld-example-app-six.vercel.app. It uses the public
third-party RealWorld API, which may be slow or unavailable; treat data created
through the demo as public and persistent outside this repository. Vercel preview
deployments intentionally require Vercel login, so future deployment validation
is performed against production after the GitHub Actions checks pass.


## Functionality overview

The example application is a social blogging site (i.e. a Medium.com clone) called "Conduit". It uses a custom API for all requests, including authentication. You can view a live demo over at https://redux.productionready.io/

**General functionality:**

- Authenticate users via JWT (login/signup pages + logout button on settings page)
- CRU* users (sign up & settings page - no deleting required)
- CRUD Articles
- CR*D Comments on articles (no updating required)
- GET and display paginated lists of articles
- Favorite articles
- Follow other users

**The general page breakdown looks like this:**

- Home page (URL: /#/ )
    - List of tags
    - List of articles pulled from either Feed, Global, or by Tag
    - Pagination for list of articles
- Sign in/Sign up pages (URL: /#/login, /#/register )
    - Use JWT (store the token in localStorage)
- Settings page (URL: /#/settings )
- Editor page to create/edit articles (URL: /#/editor, /#/editor/article-slug-here )
- Article page (URL: /#/article/article-slug-here )
    - Delete article button (only shown to article's author)
    - Render markdown from server client side
    - Comments section at bottom of page
    - Delete comment button (only shown to comment's author)
- Profile page (URL: /#/@username, /#/@username/favorites )
    - Show basic user info
    - List of articles populated from author's created articles or author's favorited articles

<br />

[![Brought to you by Thinkster](https://raw.githubusercontent.com/gothinkster/realworld/master/media/end.png)](https://thinkster.io)

## Decisions

- **Preserve behavior with end-to-end tests.** Playwright covers registration
  and login, article creation, favorites, comments, following, and pagination.
  These tests are the migration contract and are not changed to accommodate a
  regression. **Em uma frase:** behavior tests make legacy behavior an
  executable migration contract.
- **Keep the original RealWorld CSS untouched.** This project measures a stack
  migration rather than a redesign. **Em uma frase:** preserving the UI
  isolates the technical migration from visual changes.
- **Keep JWT in `localStorage`.** This follows the RealWorld specification and
  is a known security limitation of the legacy behavior. **Em uma frase:**
  the migration records known constraints instead of silently changing the
  product contract.
- **Configure the API through `REACT_APP_API_URL`.** The retired
  `conduit.productionready.io` host was replaced with
  `https://api.realworld.show/api`; Milestone 2 renamed the variable to
  `VITE_API_URL`. **Em uma frase:** configuration separates the frontend from a
  single backend host.
- **Test the production build with a native Node.js server.** Updating the
  obsolete Create React App toolchain only to make its development server run
  would mix Milestone 1 with the planned Vite migration. A dependency-free
  static server keeps this milestone focused. **Em uma frase:** testing the
  production artifact avoids upgrading unrelated tooling prematurely.
- **Use a disposable local backend for E2E.** The Django Ninja implementation is
  pinned to commit `33b88f12b9d1b67bf26c330d5d293478fc97d797`, PostgreSQL is
  pinned by image digest, and every suite starts with a new database. This
  removes shared public data and API availability from the migration contract.
  **Em uma frase:** reproducible behavior tests require owning the complete
  test environment.
- **Keep behavior scenarios unchanged.** The local runner creates the fixed
  `sarahchen` profile required by the follow scenario outside the test file, so
  `e2e/conduit.spec.ts` remains the same contract captured against the legacy
  application. **Em uma frase:** test setup may change, but the observed user
  behavior must not.
- **Count Redux explicitly.** The baseline records eight application reducer
  files and nine store slices when the router reducer is included, plus 36
  exported action types. **Em uma frase:** explicit counts make later state
  removal measurable rather than anecdotal.
- **Keep the original license and attribution.** `LICENSE.md` remains the MIT
  license with the 2020 GoThinkster copyright notice. **Em uma frase:** a
  modernization must preserve the legal and historical provenance of the code.
- **Replace CRA without upgrading the application stack.** Vite `8.4.1` and
  `@vitejs/plugin-react` `6.3.1` replaced `react-scripts`, while the resolved
  React, Router, React Redux, React Router Redux, and Redux versions stayed
  unchanged. **Em uma frase:** changing one axis at a time makes performance
  gains and regressions attributable.
- **Adapt the build to legacy JSX instead of rewriting source files.** A small
  Vite pre-transform uses Oxc for JSX stored in `.js` files, keeps the classic
  JSX runtime, and maps the Webpack-provided `global` name to `globalThis`.
  **Em uma frase:** a narrow compatibility adapter keeps a tooling migration
  from becoming an application rewrite.
- **Keep Rspack experimental and disposable.** Rspack `2.3.6` was measured in a
  temporary worktree and removed afterward; Vite was faster and produced less
  raw output for this application. **Em uma frase:** benchmarks are useful when
  they inform a decision without adding permanent project complexity.
- **Introduce TypeScript at the API boundary.** TypeScript `7.0.2` runs in strict
  and no-emit mode with `allowJs`, while `checkJs` remains disabled so existing
  JavaScript can migrate in small, reviewable slices. `src/api.ts` now owns API
  URL, JWT header, and request handling; `src/agent.js` keeps the endpoint facade
  consumed by the application. **Em uma frase:** a typed boundary adds useful
  guarantees without turning an incremental migration into a rewrite.
- **Describe legacy HTTP modules locally.** The retained SuperAgent packages do
  not publish TypeScript declarations, so a minimal structural declaration uses
  `unknown` at the response boundary instead of adding unrelated runtime or type
  packages. **Em uma frase:** local types isolate legacy integration details
  while keeping the application dependency axis unchanged.
- **Remove the state blocker before upgrading React.** Package metadata shows
  that React Redux 5 only accepts React through version 16, TanStack Query 4.44
  accepts React 16.8 through 19, and TanStack Query 5 requires React 18 or 19.
  The proposed staircase therefore removes Redux with Query 4 before changing
  React, then upgrades Query after React 18. **Em uma frase:** compatibility
  evidence, not upgrade fashion, determines the migration order.
- **Move Router and React through explicit majors.** Router 6 still accepts
  React 16.8, Router 7 requires React 18, and Router 8 requires React 19.2.7 and
  removes `react-router-dom`; React 19 also requires the modern JSX transform.
  Each major is therefore a separate E2E boundary. **Em uma frase:** explicit
  version gates turn a risky big-bang upgrade into attributable steps.
- **Use TanStack Query for server state and context only for the session.** Exact
  TanStack Query `4.44.0` now owns article, list, tag, profile, and comment data;
  a small React context owns only the JWT and authenticated user. Redux, React
  Redux, React Router Redux, their middleware/devtools packages, and direct
  history creation were removed while React 16.14 and Router 4.3.1 stayed fixed.
  **Em uma frase:** server state belongs in a server-state cache, while the small
  authenticated session does not justify a global application store.
- **Use Router 5 as an API bridge, not a feature milestone.** React Router and
  React Router DOM moved from `4.3.1` to exact `5.3.4`; routes now render child
  elements, function containers read parameters with `useParams`, and narrow
  `useHistory` adapters preserve redirects in the remaining classes. `Switch`,
  URLs, route order, and behavior remain unchanged until the separately approved
  Router 6 step. **Em uma frase:** an intermediate major is valuable when it
  removes deprecated integration patterns before the breaking upgrade.
- **Preserve `@username` URLs through Router 6's stricter path grammar.** Router
  6 requires dynamic parameters to occupy a complete segment, so the former
  `@:username` pattern no longer matches. Profile routes now capture the complete
  `@username` segment, validate its prefix, and strip `@` only before API calls.
  **Em uma frase:** public URLs stay stable even when a router's internal path
  grammar becomes stricter.
- **Do not hide audit findings behind an unapproved upgrade.** Exact Router
  `6.30.3` satisfies this milestone's compatibility staircase but has advisories
  published after the matrix was recorded; the legacy Marked/SuperAgent chain
  also remains vulnerable. No automatic audit fix was applied because it would
  cross the approved version boundary. **Em uma frase:** security findings must
  be visible and scheduled, not silently mixed into an unrelated migration.
- **Treat React 17 as a compatibility step, not a rewrite.** React and React DOM
  moved together from `16.14.0` to exact `17.0.2`, while `ReactDOM.render`, the
  classic JSX runtime, and the three legacy lifecycle methods stayed unchanged.
  Root modernization belongs to React 18, and lifecycle/Strict Mode work remains
  separately attributable. **Em uma frase:** a stepping-stone major is safest
  when it changes the version axis without smuggling in architectural work.
- **Adopt the React 18 root without enabling Strict Mode.** React and React DOM
  moved together to exact `18.3.1`, and the single legacy render call became
  `createRoot(...).render(...)`. Automatic batching is now active and covered by
  the unchanged E2E flows, while development remount checks remain separate from
  the three retained legacy lifecycles. **Em uma frase:** enable the required
  production renderer first, then harden development semantics independently.
- **Migrate Query semantics manually instead of running an unnecessary codemod.**
  All 13 query and mutation hooks already used object signatures, so Query 5 only
  required replacing pagination's removed `keepPreviousData` option with its
  identity helper and mutation `isLoading` with `isPending`. Cache keys,
  callbacks, and invalidation APIs stayed intact. **Em uma frase:** inspect the
  actual API surface first, then change only the semantics the new major removed.
- **Use Router 7's simplified package without changing routing architecture.**
  The app only uses declarative routing, so `react-router-dom` was removed and all
  13 imports moved to `react-router`; data-router future flags, splat changes,
  fetchers, and hydration work did not apply. Existing routes, links, parameters,
  and replace redirects remained intact. **Em uma frase:** adopt the new package
  boundary while leaving an already-compatible route model alone.
- **Modernize JSX output before React 19 without rewriting components.** The
  React plugin now uses its automatic default and the custom Oxc transform for
  legacy `.js` JSX emits `react/jsx-runtime` helpers. Fourteen imports used only
  by the classic transform were removed; twelve namespace imports needed by
  classes, context, and hooks remain. **Em uma frase:** change compiler semantics
  first, then upgrade the runtime against already-modern output.
- **Upgrade React 19 without folding in the class migration.** React and React
  DOM moved together to exact `19.3.1`; the root and automatic JSX runtime were
  already compatible, and no removed API or official migration-codemod target
  remained. Three retained class lifecycles received React's documented
  `UNSAFE_` names to preserve behavior without development warnings. Strict Mode
  and class-to-function conversion remain separate milestones. **Em uma frase:**
  adopt the new runtime with the smallest compatibility edits, then modernize
  component architecture independently.
- **Finish the version staircase in Router 8 without adopting Data Mode.** React
  Router moved from exact `7.18.7` to `8.5.3`; all 13 imports and the declarative
  `BrowserRouter`/`Routes` architecture were already compatible, so no source
  edit or DOM subpath import was needed. The stable default now wraps router state
  updates in React transitions, while URLs, parameters, links, and replace
  navigation remain covered by the unchanged behavior suite. **Em uma frase:**
  upgrade the routing runtime without changing a route model that already fits
  the new major.
- **Sanitize the article body with DOMPurify instead of marked's removed option.**
  The original renderer passed `{ sanitize: true }` to `marked` and injected the
  result with `dangerouslySetInnerHTML`. That option was deprecated in `0.7.0` and
  removed in `2.0.0`, so `marked` `18.4.0` ignores it and raw article HTML reaches
  the DOM. A new `ArticleBody` component parses with `marked` and sanitizes with
  `DOMPurify` `3.5.1`, imported on demand so the sanitizer stays in its own
  30,470 B raw / 12,092 B gzip chunk. **Em uma frase:** keep the Markdown parser
  and add the sanitizer the parser no longer provides.
- **Use native fetch behind the existing API boundary.** `src/api.ts` now owns
  JSON serialization and parsing, JWT headers, HTTP status checks, and a small
  error object that preserves the former `error.response.body` contract.
  `src/agent.js` and its consumers remain unchanged, while removing SuperAgent
  also removes 25 installed packages and clears the final `form-data` and `qs`
  audit findings. **Em uma frase:** replace the transport without changing the
  application-facing API or its validation-error behavior.
- **Self-host the original theme, fonts, and icons.** The theme CDN now returns
  404, and browser inspections showed external CSS/font failures. The preserved
  Conduit stylesheet, the Latin subsets of its three used font families, and the
  eight consumed Ionicons glyphs now ship from `public/assets/`, with their
  licenses recorded in `THIRD_PARTY_NOTICES.md`. **Em uma frase:** own the assets
  required to render the product instead of depending on retired CDNs.
- **Deploy the static SPA to Vercel through Git integration.** The approved
  production design uses `master` for production, isolated previews for other
  branches and pull requests, `dist/` as the static output, and a versioned
  fallback rewrite for every `BrowserRouter` route. GitHub Actions will verify
  the application while Vercel publishes it, avoiding a long-lived deploy token
  in CI. The complete rollout, smoke-test, and rollback design is recorded in
  `docs/deployment-plan.md`. **Em uma frase:** keep quality gates and hosting
  responsibilities separate while preserving the application's root URLs.
