# Migration notes

The original [React and Redux client](https://github.com/gothinkster/react-redux-realworld-example-app) supplied the UI and RealWorld workflows. This fork changed the implementation in stages so failures could be traced to a smaller change.

[Full earlier migration record at cdf65b7a6b111b2b609176be130b99e5e223c49e](https://github.com/lucaasmgva/react-redux-realworld-example-app/blob/cdf65b7a6b111b2b609176be130b99e5e223c49e/docs/migration-log.md) · [Historical dependency constraints](compat-matrix.md)

## What changed and why

| Problem | Approach and trade-off | Evidence |
| --- | --- | --- |
| A rewrite could change behavior before parity was measurable. | Capture browser workflows first. Move from CRA to Vite and introduce a typed API boundary before changing the application libraries. Browser tests cost more to run but exercise navigation and persistence together. | [Behavior suite](../e2e/conduit.spec.ts), [Vite configuration](../vite.config.ts) |
| Legacy peers blocked a direct React upgrade. | Remove Redux while React 16 still works with Query 4. Move Router through 5 and 6, React through 17 and 18, then Query 5 and Router 7. Adopt automatic JSX before React 19 and Router 8. Temporary adapters avoided converting every class at once. | [Rejected upgrade orders](compat-matrix.md#rejected-orders), [current dependencies](../package.json) |
| Network responses could cross session boundaries. | Replace SuperAgent with native fetch, propagate cancellation and validate payloads. Compare identity at request and response time instead of logging out on every 401. | [Request lifecycle](ARCHITECTURE.md), [concurrency tests](../src/lib/auth-concurrency.test.ts) |
| Markdown parsing alone did not protect the HTML sink. | Sanitize after parsing and load rendering libraries on demand. Splitting moves work to article navigation rather than eliminating it. | [Rendering boundary](../src/routes/Article/index.tsx), [browser regression](../e2e/conduit.spec.ts) |
| Selected pages could repeat results, while errors looked like loading. | Share page sizes with the adapter, test actual URLs and content, and isolate retries by query. Native buttons replace empty navigation links. | [Route tests](../src/routes/queries.test.tsx), [keyboard and navigation tests](../e2e/queries.spec.ts) |

## Reproduce the checks

Use a clean checkout of the revision under comparison. Record `git rev-parse HEAD`, `git status --short`, `node -v`, `npm -v`, the operating system and API configuration. Local changes are not evidence of a CI run for HEAD. Install with `npm ci` on Node 26.x.

| Question | Command and scope |
| --- | --- |
| Are the application, tests and tooling typed? | `npm run typecheck` checks four TypeScript projects. `npm run lint` covers `src` with zero warnings allowed. |
| Which paths are exercised? | `npm test` runs Vitest. `npm run test:coverage` uses V8 for `src/lib`, `src/hooks`, `src/components` and `src/routes`, not Playwright. See [coverage configuration](../vitest.config.ts). |
| How large is the entry? | `npm run build`, then `npm run check-bundle-budget`. The [budget script](../scripts/check-bundle-budget.mjs) reports raw bytes and Node `gzipSync` bytes for the main `index-*.js` entry. It is not a total download measurement. |
| Which files count? | `git ls-files -- src scripts` lists tracked files in both directories, including tests. It excludes untracked work and browser specs outside those directories. |
| Which checks ran remotely? | Match the full SHA and attempt in [CI](https://github.com/lucaasmgva/react-redux-realworld-example-app/actions/workflows/ci.yml). See the [workflow](../.github/workflows/ci.yml) for job boundaries. |

For browser fixtures, the disposable backend and release checks, see the [deployment guide](deployment-plan.md).

To measure all generated JavaScript after a public build, run the following from the root in Bash or PowerShell. It compresses each file separately with the same Node defaults as the budget script. The total includes the entry and lazy chunks, not CSS, fonts, images or external requests. It is not the initial page transfer.

```sh
node --input-type=module -e "import fs from 'node:fs'; import { gzipSync } from 'node:zlib'; const dir='dist/assets/'; const files=fs.readdirSync(dir).filter(f=>f.endsWith('.js')).map(f=>fs.readFileSync(dir+f)); console.log({chunks:files.length, raw:files.reduce((n,b)=>n+b.length,0), gzip:files.reduce((n,b)=>n+gzipSync(b).length,0)})"
```

## Reading historical measurements

The earlier record reports a larger main JavaScript bundle after migration. That cost is not a page-load benchmark. Compare like entry points using the same compression method; report lazy JavaScript and self-hosted styles, fonts and icons separately. Do not compare single build times across machines.

The [December 8 README](https://github.com/lucaasmgva/react-redux-realworld-example-app/blob/306da4d80f34510a915927204deeea0cd0775c6e/README.md) attributes its snapshot to `7ae3203dc45a343780543664dff5fafb32de28dc`. The [December 10 README](https://github.com/lucaasmgva/react-redux-realworld-example-app/blob/cdf65b7a6b111b2b609176be130b99e5e223c49e/README.md) labels the table `306da4d` but includes later route tests. Check `git diff --stat 7ae3203 306da4d` and `git log --oneline 306da4d..cdf65b7 -- src/routes` before attributing any result to a revision.

The original annotated tag points to `ee72eba4056392c95a27bc48d385d3f54ba38a18`. Resolve it with `git rev-parse "v0-original^{commit}"` rather than comparing the tag object to a commit. For historical file inventories, use `git ls-tree -r --name-only <commit> -- src scripts` with the relevant commit instead of counting files in the current working tree.
