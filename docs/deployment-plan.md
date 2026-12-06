# Deployment plan

This document records the approved production-hosting design. It does not create
the hosting project, enable continuous delivery, or change the application.
Those actions belong to the separately tracked delivery milestone.

## Decision

Deploy the static Vite application to **Vercel** through its GitHub integration.
Use `master` as the production branch and treat every other branch and pull
request as a preview deployment.

The application remains a client-rendered single-page application. Vercel will
run `npm run build` and publish `dist/`; no server-side rendering, Vercel
Functions, or additional runtime dependency is required.

## Why Vercel

- The repository already builds a conventional Vite `dist/` directory that
  Vercel detects without changing the build system.
- The application uses `BrowserRouter` and root-relative URLs such as
  `/article/:id`, `/assets/main.css`, and `/favicon.ico`. Vercel can preserve
  those public URLs with one version-controlled SPA rewrite.
- Git integration provides isolated preview deployments for pull requests and
  production deployment from one designated branch.
- Production domains can be moved back to the immediately previous deployment
  with Vercel's Hobby-plan rollback. A source revert remains the durable rollback
  and creates a new auditable deployment.
- GitHub Pages was rejected because a repository project site would require a
  subpath-aware Vite base, router basename changes, and a custom deep-link
  workaround. Cloudflare Pages is viable, but offers no material advantage for
  this static application over Vercel's direct Vite and SPA guidance.

## Production configuration

Create one Vercel project connected to
`lucaasmgva/react-redux-realworld-example-app` with these settings:

| Setting | Value |
| --- | --- |
| Framework preset | Vite |
| Production branch | `master` |
| Install command | `npm ci` |
| Build command | `npm run build` |
| Output directory | `dist` |
| Node.js version | `26.x`, matching the recorded migration environment and future CI |

Add a root `vercel.json` during the delivery milestone:

```json
{
  "$schema": "https://openapi.vercel.sh/vercel.json",
  "rewrites": [
    {
      "source": "/(.*)",
      "destination": "/index.html"
    }
  ]
}
```

This rewrite is required because direct requests to client routes such as
`/login`, `/article/:id`, and `/@username/favorites` must return the application
shell. The preview smoke test must confirm both direct client routes and generated
static assets before this configuration reaches production.

## Environment configuration

Configure `VITE_API_URL` as a non-secret build-time variable in all Vercel
environments:

| Environment | Initial value |
| --- | --- |
| Production | `https://api.realworld.show/api` |
| Preview | `https://api.realworld.show/api` |
| Development | `http://127.0.0.1:8000/api` when using a local API |

`VITE_` variables are embedded in the browser bundle and must never contain
credentials. Changing a Vercel environment variable does not mutate an existing
deployment; the project must be redeployed. The current application fallback to
`https://api.realworld.show/api` remains for local builds where the variable is
unset.

Before production is enabled, confirm that the selected API permits requests
from both the generated preview domains and the production domain. No API token,
Vercel token, or other deploy secret belongs in this repository.

## Domains and HTTPS

Use the generated `*.vercel.app` production URL for the first release. A custom
domain is optional and should be added only after the generated deployment passes
the production smoke test. If a custom domain is added, configure both apex and
`www` names and redirect one to the canonical host. Vercel manages HTTPS after
DNS ownership and configuration are valid.

## Delivery workflow boundary

The next milestone should add two independent controls:

1. **GitHub Actions CI** runs on pull requests and pushes to `master`, using a
   pinned Node.js major, `npm ci`, `npm run typecheck`, `npm run build`,
   `npm audit`, and `npm run e2e`.
2. **Vercel Git deployment** creates previews from non-production branches and
   publishes production only from `master`.

Branch protection should require the CI job and Vercel preview check before a
pull request can merge. Vercel should not be invoked from GitHub Actions, so the
repository does not need a long-lived Vercel deployment token.

## Release procedure

1. Create the Vercel project and apply the settings above without assigning a
   custom domain.
2. Add and review `vercel.json` and the CI workflow in a delivery pull request.
3. Confirm the preview build uses the intended API and that direct navigation to
   every route family returns the SPA rather than a platform 404.
4. Require green typecheck, build, audit, E2E, and Vercel preview checks.
5. Merge to `master` and wait for the production deployment to become ready.
6. Run the production smoke test below against the generated `*.vercel.app` URL.
7. Add a custom domain only if one is desired and repeat the smoke test there.

## Production smoke test

- Load `/`, `/login`, `/register`, `/settings`, one `/article/:id`, one
  `/@username`, and one `/@username/favorites` URL directly in a fresh browser.
- Confirm local theme CSS, all expected text fonts, and Ionicons return 200 from
  the same origin.
- Confirm article listing, authentication validation, profile navigation,
  favorites, comments, and sanitized Markdown behavior against the configured
  API.
- Confirm there are no failed external asset requests, console errors, page
  errors, mixed-content warnings, or unexpected requests to a different API.
- Record the deployment URL, source commit, check results, and smoke-test result
  in the delivery milestone log.

## Rollback

For an application regression, immediately use Vercel Instant Rollback to move
the production domain to the previous production deployment, then revert the
offending commit on `master`. On the Hobby plan, only the immediately previous
production deployment is available for instant rollback.

For incorrect API configuration, restore the prior environment-variable value
and redeploy; rolling back a deployment also restores the build-time value
embedded in that older bundle. DNS changes should be rolled back at the DNS
provider only when the incident is domain-related.

## Exit criteria for the delivery milestone

- Required CI checks pass on the delivery pull request.
- Vercel preview and production deployments complete from Git.
- Direct SPA route requests do not return platform 404 responses.
- The production smoke test passes with the configured API.
- Rollback instructions and the deployed URL are recorded in the repository.
- `master` and the production deployment reference the same commit.

## Official references

- [Vite on Vercel](https://vercel.com/docs/frameworks/frontend/vite)
- [Vercel supported Node.js versions](https://vercel.com/docs/functions/runtimes/node-js/node-js-versions)
- [Vercel Git deployments](https://vercel.com/docs/deployments/git)
- [Vercel environment variables](https://vercel.com/docs/environment-variables)
- [Vercel instant rollback](https://vercel.com/docs/deployments/instant-rollback)
- [Vercel custom domains](https://vercel.com/docs/domains/working-with-domains/add-a-domain)
- [GitHub Pages custom workflows](https://docs.github.com/en/pages/getting-started-with-github-pages/using-custom-workflows-with-github-pages)
- [Cloudflare Pages redirects](https://developers.cloudflare.com/pages/configuration/redirects/)