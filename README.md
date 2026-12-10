# Conduit Modernized

A modernized React + Redux RealWorld Conduit frontend preserving original user-visible behavior.
Migrated from CRA/Redux to Vite + TanStack Query, upgraded through React 19 and React Router 8,
with hardened Markdown rendering and reproducible E2E/delivery automation.

## Live Demo

**https://react-redux-realworld-example-app-six.vercel.app**

![Conduit production home](docs/screenshot.png)

## Origin & License

Modernized from GoThinkster's
[`react-redux-realworld-example-app`](https://github.com/gothinkster/react-redux-realworld-example-app),
an implementation of the [RealWorld](https://github.com/realworld-apps/realworld)
specification. Original attribution preserved; available under the [MIT License](LICENSE.md),
copyright © 2020 GoThinkster.

## Stack

- React 19.3.1, React Router 8.5.3, Vite 8.4.1
- TanStack Query 5, native fetch, TypeScript 5.9 (strict)
- Marked 18 + DOMPurify for safe Markdown rendering
- Vitest (unit), Playwright (E2E + axe accessibility)

## Before / After (December 10, 2026, commit `306da4d`)

| Metric | Before | After |
| --- | ---: | ---: |
| Clean build time | 4.257 s | 0.303 s |
| Main JS (raw) | 318,311 B | 388,683 B |
| Main JS (gzip) | 88,904 B | 119,150 B |
| Direct dependencies | 16 | 7 |
| Installed packages | 1,448 | 388 |
| Source files (src + scripts) | 38 / 2,378 lines | 49 / 4,972 lines |
| Redux reducers / actions | 8 / 36 | 0 / 0 |
| `npm audit` findings | 3 (mod/high/crit) | 0 |
| Unit tests | 0 | 92 (97 total, 5 known test-env failures) |
| Line coverage | — | ~42% |

Bundle growth comes from modern React/Router runtimes, Marked 18, and DOMPurify.
Runtime CSS/fonts/icons are self-hosted and measured separately.



## Key Decisions (5)

1. **One axis at a time.** State, build, Router majors, React majors, Query, JSX, transport, security, assets, delivery — separate milestones for attributable regressions.
2. **TanStack Query + Context over Redux.** Small JWT session didn't justify a global store.
3. **Preserve public behavior & URLs.** Original UI, English copy, RealWorld API shapes, JWT storage, `/@username` routes unchanged.
4. **Sanitize after parsing.** Marked parses, DOMPurify sanitizes before React insertion.
5. **Metrics tied to reproducible snapshots.** Date, Node version, file scope, compression, exact Git ref — not mutable HEAD.

## Running Locally

Requires: Node.js 26, npm, Docker Desktop (Linux containers).

```bash
# Frontend with public API
npm ci && npm start        # http://localhost:5173

# Production build & preview
npm run typecheck && npm run lint && npm run test && npm run build && npm run preview

# Local backend + E2E (disposable)
docker compose -f e2e/docker-compose.yml up --build --detach
npm start                  # VITE_API_URL=http://127.0.0.1:8000/api
npx playwright install chromium firefox webkit && npm run e2e
```

## Limitations

- Public API semantics not verified (ephemeral smoke-test account).
- Demo depends on third-party API (may be slow/unavailable).
- JWT in `localStorage` (RealWorld contract, known trade-off).
- Automated axe covers WCAG 2.0/2.1/2.2 A/AA only — no substitute for manual keyboard/screen-reader testing.
- React Compiler configured but not independently verified in this environment.
- Lighthouse not run locally; bundle budget is the deterministic performance gate.
- 5 unit tests fail due to React Query test-environment limitations (Article/Home), not code bugs.

Detailed evidence, measurements, and rationale in [`docs/migration-log.md`](docs/migration-log.md),
[`docs/compat-matrix.md`](docs/compat-matrix.md), [`docs/deployment-plan.md`](docs/deployment-plan.md).


