# Running and publishing Conduit

## Local development

From the repository root use Node.js 26.x, npm and `npm ci`. Run `npm start` for the frontend with the public API. [Vite](../vite.config.ts) requests `http://127.0.0.1:4100`; use the printed URL if that port is occupied. To preview the static output, stop development, run `npm run build`, then `npm run preview` on port 4100.

For manual work, first confirm port 8000 is free. In a separate terminal, start a dedicated disposable backend with `docker compose -p conduit-manual -f e2e/docker-compose.yml up --build` from the root. Check that this project name is unused before starting. Wait for migrations and the API server, then set the API root in the frontend terminal **before** starting Vite. Use synthetic data only. Stop the manual stack before running automated tests.

```bash
VITE_API_URL=http://127.0.0.1:8000/api npm start
```

```powershell
$env:VITE_API_URL = 'http://127.0.0.1:8000/api'
npm start
# After stopping Vite:
Remove-Item Env:VITE_API_URL
```

The [client](../src/lib/api.ts) defaults to `https://api.realworld.show/api`. Restart development or rebuild static output after changing the value. This is public client configuration, not a place for credentials.

## Browser checks

Install browsers with `npx playwright install chromium firefox webkit`. Stop any server on port 4100 that belongs to this project before testing. Do not stop unrelated processes.

- **Fixtures:** after `npm run build`, run `npx playwright test e2e/queries.spec.ts`. The [spec](../e2e/queries.spec.ts) intercepts API responses and the [Playwright configuration](../playwright.config.ts) starts a local static server. This does not verify backend behavior.
- **Full suite:** use Docker with Linux containers, free ports 4100 and 8000 and an isolated, disposable Compose project. Inspect `docker compose -f e2e/docker-compose.yml ps -a` and `docker volume ls` first. The [Compose file](../e2e/docker-compose.yml) names the project `conduit-e2e`; check for overrides and existing data. If ownership or disposability is uncertain, do not run the suite.

**Destructive cleanup:** [the runner](../e2e/run.js) calls `docker compose down --volumes --remove-orphans` before startup and during cleanup. It can remove existing project volumes. Do not point it at a shared project.

Once isolated, run `npm run e2e` alone. It starts Compose, prepares data, builds against the local API and launches Playwright. Do not run a separate Compose stack or `npm start` alongside it. Afterward remove local API overrides, check local configuration and run `npm run build` again before measuring or publishing. Never ship the test bundle.

The workflow runs `npm audit` on the full dependency tree. `npm audit --omit=dev` can help identify whether findings involve production packages, but does not replace the full check.

## What the repository defines

- [CI](../.github/workflows/ci.yml) defines independent quality and browser jobs for pushes and pull requests targeting `master`, plus manual runs. A successful build alone does not establish that either remote job passed.
- [Vercel configuration](../vercel.json) rewrites SPA routes to `/index.html` and sets security headers. A missing route may render “Page not found” with HTTP 200. Local preview does not validate production headers.
- Intended settings: repository root, `npm ci`, `npm run build`, output `dist`, production branch `master`, public API. The [demo URL](https://react-redux-realworld-example-app-six.vercel.app/) is a verification target, not proof of a deployed commit.

## Verify a release

1. Check the connected repository, production branch, environment scope and automatic deployment settings before pushing. A push may publish immediately. Match the preview and production deployment metadata to the full commit SHA; a hashed filename cannot establish the revision.
2. Inspect both jobs and any reruns for that SHA in [GitHub Actions](https://github.com/lucaasmgva/react-redux-realworld-example-app/actions/workflows/ci.yml). Record hosting and CI results separately.
3. Open the demo without an account. Filter by tag, read a story, visit its author and reload a deep link. Confirm requests reach the public API rather than localhost. Inspect CSP and the other response headers.
4. Verify the document links `/assets/accessibility.css`, the response contains CSS rather than fallback HTML, and the home banner computes to `rgb(47, 125, 50)`. Confirm local fonts and icons load.
5. If a regression appears, identify the last verified deployment and source revision. Check rollback availability before restoring it. Correct the source in a separate change and repeat the checks. Do not infer deployment status from the branch alone.
