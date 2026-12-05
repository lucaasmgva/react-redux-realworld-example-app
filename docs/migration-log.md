# Migration log

This log records comparable measurements for each migration phase. Commands
were run on Windows with Node.js 26.14.0 and npm 11.21.3.

| Phase | Build time | Main JS | Production build | Direct app dependencies | Installed dependencies | Source | Reducers | Actions | Summary |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | --- |
| Before | 4.257 s | 318,311 B raw / 88,904 B gzip | 347,018 B raw / 94,392 B gzip | 16 | 1,448 | 38 files / 2,378 lines | 8 application reducers / 9 store slices | 36 action types | Original Create React App, React, Router, and Redux implementation with only the API endpoint made configurable. |

## Measurement method

- **Build time:** clean `npm run build`, measured as wall-clock time after
  deleting `build/`.
- **Main JS:** `build/static/js/main.*.js`, measured in raw bytes and with
  Node.js `zlib.gzipSync`.
- **Production build:** all generated files except source maps, summed in raw
  bytes and as individually gzipped files. The complete directory including
  the source map is 1,951,028 bytes.
- **Direct app dependencies:** the original 14 `dependencies` plus the original
  two `devDependencies`. Playwright is migration infrastructure and is excluded
  from the legacy application count.
- **Installed dependencies:** packages reported by the initial legacy
  installation before Playwright was added.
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

## Legacy constraints

- `react-scripts@1.1.1` builds successfully on Node.js 26, but its development
  server fails because an obsolete dependency requires the removed
  `http_parser` binding. The E2E suite therefore serves the production bundle
  with a small dependency-free Node.js server.
- The original repository has no unit tests, standalone lint script, TypeScript
  configuration, or typecheck script. The CRA production build performs its
  bundled lint checks; TypeScript migration remains scheduled for Milestone 3.
- The initial npm installation reports 172 known vulnerabilities in the legacy
  dependency tree. No automatic audit fix was applied because dependency
  upgrades are intentionally deferred to later migration milestones.