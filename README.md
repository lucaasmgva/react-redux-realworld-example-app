# Conduit Modernized

Conduit Modernized is an incremental migration of [GoThinkster’s RealWorld React and Redux frontend](https://github.com/gothinkster/react-redux-realworld-example-app). This fork keeps the Conduit interface and public routes while moving the application to React 19, strict TypeScript, Vite and TanStack Query.

## Live Demo

[Open Conduit](https://react-redux-realworld-example-app-six.vercel.app/) · No account needed: pick a popular tag, open a story and follow the author’s name to their profile.

![Global feed with article previews, favorite counts and popular tags](docs/screenshot.png)

Local production build with synthetic data. [Mobile feed, article, editor and profile](docs/screenshots.md).

## Run locally

From the repository root, use Node.js 26.x and npm (tested with Node 26.14.0 and npm 11.21.3). The default frontend uses the public RealWorld API; Docker is not required.

```sh
npm ci
npm start
```

Open <http://127.0.0.1:4100> or the address printed by Vite. For a production preview, stop the development server, run `npm run build`, then `npm run preview`.

## Decisions

- **[Migrate incrementally](docs/migration-log.md).** Instead of rewriting the app, the fork changed state management, routing and rendering in separate steps. In one sentence: smaller upgrades made regressions easier to trace.
- **[Isolate sessions](docs/ARCHITECTURE.md#why-a-late-401-cannot-log-out-a-new-session).** Context owns identity; TanStack Query caches server data. In one sentence: a failed request can invalidate only the session that sent it.
- **[Test what readers see](src/routes/queries.test.tsx).** A highlighted page alone can hide a repeated request. In one sentence: tests check the requested offset, the selected page and the articles on screen.
- **[Distinguish sign-in links](e2e/conduit.spec.ts).** The feed can add several “Sign in to favorite” links after logout. In one sentence: the login test matches the exact link name in navigation instead of clicking the first partial match.
- **[Separate build checks from deployment](docs/deployment-plan.md#verify-a-release).** A passing workflow does not identify the code served by the demo. In one sentence: verify the deployed revision and its assets independently.

## Verify the changes

```sh
npm run typecheck
npm run lint
npm test
npm run test:coverage
npm run build
npm run check-bundle-budget
npm audit
```

See [test scope and measurements](docs/migration-log.md#reproduce-the-checks), [browser tests and deployment](docs/deployment-plan.md) and [CI runs](https://github.com/lucaasmgva/react-redux-realworld-example-app/actions/workflows/ci.yml). The browser runner deletes test volumes; read the isolation instructions before using it.

## Limits and attribution

The demo depends on public API availability. The JWT persists in `localStorage`, where scripts running on this origin can read it. Automated axe checks complement rather than replace manual keyboard and screen-reader testing.

Cline assisted with regression tests, interface fixes and documentation in this review.

Based on the [RealWorld specification](https://github.com/realworld-apps/realworld). Copyright © 2020 GoThinkster. [MIT License](LICENSE.md) · [Third-party notices](THIRD_PARTY_NOTICES.md).
