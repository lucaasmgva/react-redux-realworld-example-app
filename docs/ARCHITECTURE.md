# How Conduit handles requests

[React Router](../src/routes/App.tsx) selects a route in the browser. The [application root](../src/index.tsx) provides one QueryClient and a session provider. Identity and server data have different lifetimes: signing out clears cached data, but a failed tags request should not affect the reader’s session or the article list.

```mermaid
flowchart TD
    Root[Application root] --> Session[SessionProvider]
    Root --> Cache[QueryClient]
    Session --> Storage[localStorage]
    Session --> Routes[Route components]
    Routes --> Queries[Queries and mutations]
    Queries --> Cache
    Queries --> Agent[Endpoint adapter]
    Routes --> Forms[Form actions]
    Forms --> Agent
    Session -->|Restore user| Agent
    Agent --> Client[HTTP client]
    Client -->|fetch| Server[RealWorld API]
    Server -->|Response| Client
    Client --> Validation[Zod validation]
    Client -->|Authenticated 401 with request snapshot| Session
```

## Why a late 401 cannot log out a new session

1. [SessionProvider](../src/hooks/session.tsx) initializes the client snapshot from the stored JWT, if present. Restoration calls `Auth.current` with an abort signal. Cleanup resets the in-flight guard synchronously so a Strict Mode remount can start before the old rejection handler runs.
2. The [endpoint adapter](../src/lib/agent.ts) specifies a schema and an authentication policy. The [HTTP client](../src/lib/api.ts) captures **both token and generation before `fetch`**. It uses that token for the header, not a later value read after the network response.
3. Only an authenticated request sent with a token reports HTTP 401 to the session handler. It passes the captured pair. The handler compares both fields with `getAuthSnapshot()` at response time, not with an earlier React render.
4. Suppose a request starts in generation 4. The reader signs out and signs in again. Even if the server issues the same token, the generation has changed. The old request still rejects, but its 401 cannot clear the new session. A matching 401 invalidates the snapshot, clears the persisted JWT and QueryClient, and updates React state.

| Policy | Examples | Sends an available JWT | Can trigger invalidation |
| --- | --- | --- | --- |
| Public | Login, registration, tags | No | No |
| Optional | Global articles, profiles, comments list | Yes | No |
| Authenticated | Current user, personal feed, article writes | Yes | Only on a matching 401 |

A failed restoration marks startup complete; a network error is not proof of an expired token. See [session restoration and invalidation](../src/hooks/session.test.tsx), [endpoint policy tests](../src/lib/agent-auth-policy.test.ts) and [concurrent requests](../src/lib/auth-concurrency.test.ts).

## Cache and navigation

[Query keys](../src/lib/queries.ts) distinguish article lists by scope, filter or user, and zero-based page. The [Home route](../src/routes/Home/index.tsx) resets the page when filters change. [Profiles](../src/routes/Profile.tsx) remount their list when the author, tab or session generation changes. Requests and controls share page sizes: ten for feeds and tags, five for author and favorites. The offset is the page index times that size, even when the last response is short.

Queries pass `AbortSignal` through the adapter to `fetch`. A new list key does not show the previous page as current. A refresh of the same key can retain data; [query feedback](../src/components/QueryStatus.tsx) identifies stale results and retries only the affected query. A missing article or profile is distinct from a transient failure. The [editor](../src/routes/Editor.tsx) keeps draft fields separate from refetched article data.

## Data and rendering boundaries

- [Zod schemas](../src/lib/api-schemas.ts) validate successful responses at runtime. An empty body must be accepted by the endpoint schema; malformed JSON is not an empty body. HTTP failures retain their status for route handling. See [transport tests](../src/lib/api.test.ts).
- A valid string can still contain unsafe markup. The [article view](../src/routes/Article/index.tsx) parses Markdown with Marked, sanitizes the resulting HTML with DOMPurify, then inserts it into the page. Cleanup ignores obsolete parsing results. The [browser suite](../e2e/conduit.spec.ts) exercises scripts, event handlers and unsafe links.
- [Hosting headers](../vercel.json) restrict script sources. They do not make a JWT in local storage inaccessible to same-origin scripts.
