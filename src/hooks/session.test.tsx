/// <reference types="@testing-library/jest-dom" />
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, cleanup, render, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import React, { useEffect, StrictMode } from 'react';
import { SessionProvider, useSession } from './session';
import type { User } from '../lib/api-schemas';
import agent, { setAuthSnapshot, getAuthSnapshot } from '../lib/agent';
import type { SessionValue } from './session';

const user: User = {
  username: 'session-user',
  email: 'session-user@example.com',
  token: 'session-token',
  bio: null,
  image: null,
};

const userA: User = {
  username: 'session-a',
  email: 'session-a@example.com',
  token: 'token-a',
  bio: null,
  image: null,
};

const userB: User = {
  username: 'session-b',
  email: 'session-b@example.com',
  token: 'token-b',
  bio: null,
  image: null,
};

const originalFetch = globalThis.fetch;

function response(status: number, body: unknown): Response {
  return {
    ok: status >= 200 && status < 300,
    status,
    statusText: status === 401 ? 'Unauthorized' : 'OK',
    url: 'https://api.realworld.show/api/user',
    text: async () => JSON.stringify(body),
  } as Response;
}

interface DeferredResponse {
  promise: Promise<Response>;
  resolve: (response: Response) => void;
}

function deferredResponse(): DeferredResponse {
  let resolve!: (response: Response) => void;
  const promise = new Promise<Response>(nextResolve => {
    resolve = nextResolve;
  });
  return { promise, resolve };
}

function createQueryClient(): QueryClient {
  return new QueryClient({
    defaultOptions: {
      queries: { retry: false },
      mutations: { retry: false },
    },
  });
}

function renderSession(
  queryClient: QueryClient,
  options?: { wrapper?: React.ComponentType<{ children: React.ReactNode }>; strictMode?: boolean }
): () => SessionValue {
  let currentSession: SessionValue | null = null;

  const Consumer = () => {
    currentSession = useSession();
    return null;
  };

  const Wrapper = options?.wrapper ?? (({ children }) => children);

  const tree = (
    <QueryClientProvider client={queryClient}>
      <SessionProvider queryClient={queryClient}>
        <Wrapper>
          <Consumer />
        </Wrapper>
      </SessionProvider>
    </QueryClientProvider>
  );

  render(options?.strictMode ? <StrictMode>{tree}</StrictMode> : tree);

  return () => {
    if (!currentSession) {
      throw new Error('Session context has not rendered');
    }
    return currentSession;
  };
}

describe('SessionProvider', () => {
  beforeEach(() => {
    window.localStorage.clear();
    setAuthSnapshot(null, 0);
  });

  afterEach(() => {
    cleanup();
    window.localStorage.clear();
    setAuthSnapshot(null, 0);
    globalThis.fetch = originalFetch;
    vi.restoreAllMocks();
  });

  it('keeps setUser stable after updating the session', async () => {
    const queryClient = new QueryClient();
    let effectRuns = 0;

    const Consumer = () => {
      const { setUser } = useSession();

      useEffect(() => {
        effectRuns += 1;
        if (effectRuns === 1) {
          setUser(user);
        }
      }, [setUser]);

      return null;
    };

    render(
      <SessionProvider queryClient={queryClient}>
        <Consumer />
      </SessionProvider>,
    );

    await waitFor(() => {
      expect(window.localStorage.getItem('jwt')).toBe(user.token);
    });
    expect(effectRuns).toBe(1);
  });

  it('preserves session B and its cache after a stale authenticated 401 from session A', async () => {
    const queryClient = createQueryClient();
    const staleResponse = deferredResponse();
    let deferNextRequest = false;

    const fetchMock = vi.fn(async (_input: RequestInfo | URL, init?: RequestInit) => {
      if (deferNextRequest) {
        deferNextRequest = false;
        return staleResponse.promise;
      }

      const authorization = new Headers(init?.headers).get('authorization');
      const restoredUser = authorization === `Token ${userA.token}` ? userA : userB;
      return response(200, { user: restoredUser });
    });
    globalThis.fetch = fetchMock;

    const getSession = renderSession(queryClient);

    await act(async () => {
      getSession().setUser(userA);
    });
    await waitFor(() => {
      expect(getSession().currentUser).toEqual(userA);
      expect(window.localStorage.getItem('jwt')).toBe(userA.token);
    });
    expect(fetchMock).not.toHaveBeenCalled();

    deferNextRequest = true;
    const staleRequest = agent.Auth.current();
    await waitFor(() => {
      expect(fetchMock).toHaveBeenCalledTimes(1);
    });

    await act(async () => {
      getSession().logout();
      getSession().setUser(userB);
    });
    await waitFor(() => {
      expect(getSession().currentUser).toEqual(userB);
      expect(window.localStorage.getItem('jwt')).toBe(userB.token);
    });
    expect(fetchMock).toHaveBeenCalledTimes(1);

    const sessionBCache = { owner: userB.username };
    queryClient.setQueryData(['private', 'session-b'], sessionBCache);

    staleResponse.resolve(response(401, { errors: { token: ['is invalid'] } }));
    await expect(staleRequest).rejects.toThrow('401');

    expect(getSession().currentUser).toEqual(userB);
    expect(getSession().token).toBe(userB.token);
    expect(window.localStorage.getItem('jwt')).toBe(userB.token);
    expect(queryClient.getQueryData(['private', 'session-b'])).toEqual(sessionBCache);

    await agent.Auth.current();
    const latestRequest = fetchMock.mock.calls.at(-1)?.[1];
    expect(new Headers(latestRequest?.headers).get('authorization')).toBe(`Token ${userB.token}`);
  });

  it('clears the current session, JWT and private cache after its authenticated 401', async () => {
    const queryClient = createQueryClient();
    let rejectNextRequest = false;
    const fetchMock = vi.fn(async (_input: RequestInfo | URL, init?: RequestInit) => {
      if (rejectNextRequest) {
        rejectNextRequest = false;
        return response(401, { errors: { token: ['is invalid'] } });
      }

      expect(new Headers(init?.headers).get('authorization')).toBe(`Token ${userA.token}`);
      return response(200, { user: userA });
    });
    globalThis.fetch = fetchMock;

    const getSession = renderSession(queryClient);
    await act(async () => {
      getSession().setUser(userA);
    });
    await waitFor(() => {
      expect(getSession().currentUser).toEqual(userA);
    });
    expect(fetchMock).not.toHaveBeenCalled();

    queryClient.setQueryData(['private', 'session-a'], { owner: userA.username });
    rejectNextRequest = true;

    await expect(agent.Auth.current()).rejects.toThrow('401');
    await waitFor(() => {
      expect(getSession().currentUser).toBeNull();
      expect(getSession().token).toBeNull();
    });

    expect(window.localStorage.getItem('jwt')).toBe('');
    expect(queryClient.getQueryData(['private', 'session-a'])).toBeUndefined();
  });

  it('distinguishes sessions by generation when logout and login reuse the same JWT', async () => {
    const queryClient = createQueryClient();
    const sharedToken = 'shared-token';
    const firstUser = { ...userA, token: sharedToken };
    const secondUser = { ...userB, token: sharedToken };
    const staleResponse = deferredResponse();
    let deferNextRequest = false;

    const fetchMock = vi.fn(async (_input: RequestInfo | URL, init?: RequestInit) => {
      if (deferNextRequest) {
        deferNextRequest = false;
        return staleResponse.promise;
      }

      expect(new Headers(init?.headers).get('authorization')).toBe(`Token ${sharedToken}`);
      return response(200, { user: secondUser });
    });
    globalThis.fetch = fetchMock;

    const getSession = renderSession(queryClient);
    await act(async () => {
      getSession().setUser(firstUser);
    });
    await waitFor(() => {
      expect(getSession().currentUser).toEqual(firstUser);
    });
    expect(fetchMock).not.toHaveBeenCalled();

    deferNextRequest = true;
    const staleRequest = agent.Auth.current();
    await waitFor(() => {
      expect(fetchMock).toHaveBeenCalledTimes(1);
    });

    await act(async () => {
      getSession().logout();
      getSession().setUser(secondUser);
    });
    await waitFor(() => {
      expect(getSession().currentUser).toEqual(secondUser);
    });
    expect(fetchMock).toHaveBeenCalledTimes(1);

    staleResponse.resolve(response(401, { errors: { token: ['is invalid'] } }));
    await expect(staleRequest).rejects.toThrow('401');

    expect(getSession().currentUser).toEqual(secondUser);
    expect(getSession().token).toBe(sharedToken);
    expect(window.localStorage.getItem('jwt')).toBe(sharedToken);
  });

  it('does not restore a logged-out session after its pending restoration resolves', async () => {
    const queryClient = createQueryClient();
    const restoration = deferredResponse();
    window.localStorage.setItem('jwt', userA.token);
    globalThis.fetch = vi.fn(() => restoration.promise);

    const getSession = renderSession(queryClient);
    await waitFor(() => {
      expect(globalThis.fetch).toHaveBeenCalledTimes(1);
      expect(getSession().token).toBe(userA.token);
    });

    await act(async () => {
      getSession().logout();
    });
    restoration.resolve(response(200, { user: userA }));

    await waitFor(() => {
      expect(getSession().appLoaded).toBe(true);
      expect(getSession().currentUser).toBeNull();
      expect(getSession().token).toBeNull();
    });
    expect(window.localStorage.getItem('jwt')).toBe('');
  });

  it('restores session correctly under React StrictMode when first restoration is aborted', async () => {
    const queryClient = createQueryClient();
    const firstRestoration = deferredResponse();
    const secondRestoration = deferredResponse();
    let callCount = 0;
    globalThis.fetch = vi.fn(async () => {
      callCount += 1;
      if (callCount === 1) {
        return firstRestoration.promise;
      }
      return secondRestoration.promise;
    });
    window.localStorage.setItem('jwt', userA.token);

    // StrictMode at the root (like src/index.tsx), wrapping SessionProvider
    // In StrictMode, both mount effects run before test continues
    const getSession = renderSession(queryClient, { strictMode: true });

    // Both effects run synchronously in StrictMode: first starts restoration,
    // cleanup aborts it, second starts new restoration
    await waitFor(() => {
      expect(globalThis.fetch).toHaveBeenCalledTimes(2);
      expect(getSession().token).toBe(userA.token);
    });

    // Resolve both pending requests
    firstRestoration.resolve(response(200, { user: userA }));
    secondRestoration.resolve(response(200, { user: userA }));

    await waitFor(() => {
      expect(getSession().appLoaded).toBe(true);
      expect(getSession().currentUser).toEqual(userA);
      expect(getSession().token).toBe(userA.token);
    });
    expect(window.localStorage.getItem('jwt')).toBe(userA.token);
  });

  it('uses the token returned by the backend during restoration if it differs from the stored JWT', async () => {
    const queryClient = createQueryClient();
    const storedToken = 'stored-token';
    const refreshedToken = 'refreshed-token-from-backend';
    const restoration = deferredResponse();
    window.localStorage.setItem('jwt', storedToken);
    globalThis.fetch = vi.fn(() => restoration.promise);

    const getSession = renderSession(queryClient);

    await waitFor(() => {
      expect(globalThis.fetch).toHaveBeenCalledTimes(1);
      expect(getSession().token).toBe(storedToken);
    });

    const refreshedUser = { ...userA, token: refreshedToken };
    restoration.resolve(response(200, { user: refreshedUser }));

    await waitFor(() => {
      expect(getSession().appLoaded).toBe(true);
      expect(getSession().currentUser).toEqual(refreshedUser);
      expect(getSession().token).toBe(refreshedToken);
    });

    expect(window.localStorage.getItem('jwt')).toBe(refreshedToken);

    const authSnapshot = getAuthSnapshot();
    expect(authSnapshot.token).toBe(refreshedToken);

    const fetchMock = vi.mocked(globalThis.fetch);
    fetchMock.mockClear();
    fetchMock.mockResolvedValue(response(200, { articles: [], articlesCount: 0 }));

    await agent.Articles.all(0);

    const authHeader = new Headers(fetchMock.mock.calls[0]?.[1]?.headers).get('authorization');
    expect(authHeader).toBe(`Token ${refreshedToken}`);
  });
});