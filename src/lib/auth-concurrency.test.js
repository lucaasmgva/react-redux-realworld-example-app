import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { SessionProvider } from '../hooks/session';
import { QueryClientProvider } from '@tanstack/react-query';
import { QueryClient } from '@tanstack/react-query';
import api, { setUnauthorizedHandler, setAuthSnapshot, getSessionGeneration } from './api';
import { UserSchema } from './api-schemas';

const API_ROOT = 'http://127.0.0.1:8000/api';
const originalFetch = globalThis.fetch;

function createFetchMock() {
  let pendingResolve = null;
  let pendingReject = null;
  const mockFetch = vi.fn((url, init) => {
    return new Promise((resolve, reject) => {
      if (init?.signal) {
        init.signal.addEventListener('abort', () => reject(new DOMException('Aborted', 'AbortError')));
        if (init.signal.aborted) { reject(new DOMException('Aborted', 'AbortError')); return; }
      }
      pendingResolve = resolve;
      pendingReject = reject;
    });
  });
  return {
    mockFetch,
    resolve: (response) => { if (pendingResolve) { pendingResolve(response); pendingResolve = null; pendingReject = null; } },
    isPending: () => pendingResolve !== null
  };
}

describe('Authentication concurrency (A/B race condition)', () => {
  let fetchMock;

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
    let unauthorizedContext = null;
    setUnauthorizedHandler((context) => { unauthorizedContext = context; });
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
    });
    await expect(requestPromise).rejects.toThrow();
    expect(getSessionGeneration()).toBe(3);
    if (unauthorizedContext) {
      expect(unauthorizedContext.token).not.toBe('token-B');
      expect(unauthorizedContext.generation).not.toBe(3);
    }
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
    });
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
    });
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
    });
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
    });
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
    });
    await expect(requestPromise).rejects.toThrow();
    expect(getSessionGeneration()).toBe(2);
  });
});