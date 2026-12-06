# Migration log

This log records comparable measurements for each migration phase. Commands
were run on Windows with Node.js 26.14.0 and npm 11.21.3.

| Phase | Build time | Main JS | Production build | Experimental Rspack build | Direct app dependencies | Installed dependencies | Source | Reducers | Actions | Summary |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | --- |
| Before | 4.257 s | 318,311 B raw / 88,904 B gzip | 347,018 B raw / 94,392 B gzip | Not run | 16 | 1,448 | 38 files / 2,378 lines | 8 application reducers / 9 store slices | 36 action types | Original Create React App, React, Router, and Redux implementation with only the API endpoint made configurable. |
| Milestone 2: Vite | 0.347 s | 254,706 B raw / 75,545 B gzip | 280,344 B raw / 79,730 B gzip | 0.417 s; 276,689 B raw / 75,103 B gzip main JS; 302,187 B raw / 79,251 B gzip production | 16 | 104 | 38 files / 2,378 lines | 8 application reducers / 9 store slices | 36 action types | Replaced CRA with Vite while retaining the resolved React, Router, and Redux versions and the unchanged E2E contract. |

## Measurement method

- **Build time:** clean `npm run build`, measured as wall-clock time after
  deleting the build output (`build/` before migration and `dist/` after it).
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
  count includes the current tooling and Playwright installation.
- **Source:** physical lines across all 38 files under `src/`, including blank
  lines and comments.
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

## Current constraints

- The original repository has no unit tests, standalone lint script, TypeScript
  configuration, or typecheck script. TypeScript migration remains scheduled
  for Milestone 3.
- The current npm installation reports three known vulnerabilities in legacy
  runtime dependencies: one moderate, one high, and one critical. No automatic
  audit fix was applied because application dependency upgrades belong to later
  migration milestones.