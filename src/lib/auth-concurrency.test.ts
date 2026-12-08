import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import type { Mock } from 'vitest';
import api, { setUnauthorizedHandler, setAuthSnapshot, getSessionGeneration } from './api';
import { UserSchema } from './api-schemas';

const API_ROOT = 'http://127.0.0.1:8000/api';
const originalFetch = globalThis.fetch;

interface FetchMock {
  mockFetch: Mock<(url: RequestInfo | URL, init?: RequestInit) => Promise<Response>>;
  resolve: (response: Partial<Response>) => void;
  isPending: () => boolean;
}

function createFetchMock(): FetchMock {
  let pendingResolve: ((value: Response) => void) | null = null;
  const mockFetch = vi.fn((url: RequestInfo | URL, init?: RequestInit) => {
    return new Promise<Response>((resolve, reject) => {
      if (init?.signal) {
        init.signal.addEventListener('abort', () => reject(new DOMException('Aborted', 'AbortError')));
        if (init.signal.aborted) { reject(new DOMException('Aborted', 'AbortError')); return; }
      }
      pendingResolve = resolve;
    });
  });
  return {
    mockFetch,
    resolve: (response: Partial<Response>) => { if (pendingResolve) { pendingResolve(response as Response); pendingResolve = null; } },
    isPending: () => pendingResolve !== null
  };
}

interface UnauthorizedContext {
  token: string | null;
  generation: number;
}

describe('Authentication concurrency (A/B race condition)', () => {
  let fetchMock: FetchMock;

  beforeEach(() => {
    vi.restoreAllMocks();
    fetchMock = createFetchMock();
    globalThis.fetch = fetchMock.mockFetch;
    api.setToken(null);
    setAuthSnapshot(null, 0);
    setUnauthorizedHandler(null);
  });

  afterEach(() => {
    globalThis.fetch = originalFetch;
    vi.restoreAllMocks();
    api.setToken(null);
    setAuthSnapshot(null, 0);
    setUnauthorizedHandler(null);
  });

  it('M63-05: Session B remains valid after stale HTTP 401 from session A', async () => {
    let unauthorizedContext: UnauthorizedContext | null = null;
    setUnauthorizedHandler((context: { token: string | null; generation: number } | null) => { if (context) unauthorizedContext = context; });
    setAuthSnapshot('token-A', 1);
    api.setToken('token-A');
    expect(getSessionGeneration()).toBe(1);
    const requestPromise = api.get('/user', UserSchema, { authPolicy: 'authenticated' });
    expect(fetchMock.isPending()).toBe(true);
    setAuthSnapshot(null, 2);
    api.setToken(null);
    setAuthSnapshot('token-B', 3);
    api.setToken('token-B');
    expect(getSessionGeneration()).toBe(3);
    fetchMock.resolve({
      ok: false, status: 401, statusText: 'Unauthorized', url: API_ROOT + '/user',
      text: async () => JSON.stringify({ errors: { token: ['invalid'] } }),
      json: async () => ({ errors: { token: ['invalid'] } })
    } as Partial<Response>);
    await expect(requestPromise).rejects.toThrow();
    expect(getSessionGeneration()).toBe(3);
    if (unauthorizedContext) {
      const ctx = unauthorizedContext as UnauthorizedContext;
      expect(ctx.token).not.toBe('token-B');
      expect(ctx.generation).not.toBe(3);
    }

    const abortController = new AbortController();
    const abortedRequest = api.get('/user', UserSchema, {
      authPolicy: 'authenticated',
      signal: abortController.signal
    });
    abortController.abort();
    await expect(abortedRequest).rejects.toMatchObject({ name: 'AbortError' });
  });

  it('M63-06: HTTP 401 from current session invalidates the session', async () => {
    let invalidated = false;
    setUnauthorizedHandler((context) => {
      if (context && context.token === 'token-current' && context.generation === 1) { invalidated = true; }
    });
    setAuthSnapshot('token-current', 1);
    api.setToken('token-current');
    const requestPromise = api.get('/user', UserSchema, { authPolicy: 'authenticated' });
    expect(fetchMock.isPending()).toBe(true);
    fetchMock.resolve({
      ok: false, status: 401, statusText: 'Unauthorized', url: API_ROOT + '/user',
      text: async () => '', json: async () => ({})
    } as Partial<Response>);
    await expect(requestPromise).rejects.toThrow();
    expect(invalidated).toBe(true);
  });

  it('M63-07: HTTP 401 from old session does not invalidate current session', async () => {
    setAuthSnapshot('token-A', 1);
    api.setToken('token-A');
    const requestPromise = api.get('/user', UserSchema, { authPolicy: 'authenticated' });
    expect(fetchMock.isPending()).toBe(true);
    setAuthSnapshot('token-B', 2);
    api.setToken('token-B');
    fetchMock.resolve({
      ok: false, status: 401, statusText: 'Unauthorized', url: API_ROOT + '/user',
      text: async () => '', json: async () => ({})
    } as Partial<Response>);
    await expect(requestPromise).rejects.toThrow();
    expect(getSessionGeneration()).toBe(2);
  });

  it('M63-08: Public endpoint 401 does not invalidate session', async () => {
    setAuthSnapshot('token-current', 1);
    api.setToken('token-current');
    const requestPromise = api.post('/users', UserSchema, {
      authPolicy: 'public',
      body: { user: { username: 'x', email: 'x@e.com', password: 'p' } }
    });
    fetchMock.resolve({
      ok: false, status: 401, statusText: 'Unauthorized', url: API_ROOT + '/users',
      text: async () => '', json: async () => ({})
    } as Partial<Response>);
    await expect(requestPromise).rejects.toThrow();
    expect(getSessionGeneration()).toBe(1);
  });

  it('M63-09: HTTP 403 does not invalidate session', async () => {
    setAuthSnapshot('token-current', 1);
    api.setToken('token-current');
    const requestPromise = api.get('/user', UserSchema, { authPolicy: 'authenticated' });
    fetchMock.resolve({
      ok: false, status: 403, statusText: 'Forbidden', url: API_ROOT + '/user',
      text: async () => '', json: async () => ({})
    } as Partial<Response>);
    await expect(requestPromise).rejects.toThrow();
    expect(getSessionGeneration()).toBe(1);
  });

  it('M63-10: Token rotation protects against stale responses', async () => {
    setAuthSnapshot('token-v1', 1);
    api.setToken('token-v1');
    const requestPromise = api.get('/user', UserSchema, { authPolicy: 'authenticated' });
    expect(fetchMock.isPending()).toBe(true);
    setAuthSnapshot('token-v2', 2);
    api.setToken('token-v2');
    fetchMock.resolve({
      ok: false, status: 401, statusText: 'Unauthorized', url: API_ROOT + '/user',
      text: async () => '', json: async () => ({})
    } as Partial<Response>);
    await expect(requestPromise).rejects.toThrow();
    expect(getSessionGeneration()).toBe(2);
  });
});
