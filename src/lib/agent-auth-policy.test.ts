import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import agent, { setAuthSnapshot, setUnauthorizedHandler } from './agent';

const originalFetch = globalThis.fetch;

const user = {
  username: 'policy-user',
  email: 'policy-user@example.com',
  token: 'response-token',
  bio: null,
  image: null,
};

function response(status: number, body: unknown): Response {
  return {
    ok: status >= 200 && status < 300,
    status,
    statusText: status === 401 ? 'Unauthorized' : status === 403 ? 'Forbidden' : 'OK',
    url: 'https://api.realworld.show/api/test',
    text: async () => JSON.stringify(body),
  } as Response;
}

function authorizationHeader(callIndex = 0): string | null {
  const fetchMock = vi.mocked(globalThis.fetch);
  const init = fetchMock.mock.calls[callIndex]?.[1];
  return new Headers(init?.headers).get('authorization');
}

describe('agent authentication policies', () => {
  beforeEach(() => {
    setAuthSnapshot('existing-token', 7);
    setUnauthorizedHandler(null);
    globalThis.fetch = vi.fn();
  });

  afterEach(() => {
    globalThis.fetch = originalFetch;
    setUnauthorizedHandler(null);
    setAuthSnapshot(null, 0);
    vi.restoreAllMocks();
  });

  it('does not send Authorization when logging in', async () => {
    vi.mocked(globalThis.fetch).mockResolvedValue(response(200, { user }));

    await agent.Auth.login(user.email, 'password');

    expect(authorizationHeader()).toBeNull();
  });

  it('does not send Authorization when registering', async () => {
    vi.mocked(globalThis.fetch).mockResolvedValue(response(200, { user }));

    await agent.Auth.register(user.username, user.email, 'password');

    expect(authorizationHeader()).toBeNull();
  });

  it('does not invalidate an existing session after login returns 401', async () => {
    const onUnauthorized = vi.fn();
    setUnauthorizedHandler(onUnauthorized);
    vi.mocked(globalThis.fetch).mockResolvedValue(response(401, {
      errors: { 'email or password': ['is invalid'] },
    }));

    await expect(agent.Auth.login(user.email, 'wrong-password')).rejects.toThrow('401');

    expect(onUnauthorized).not.toHaveBeenCalled();
  });

  it('does not invalidate an existing session after registration returns 401', async () => {
    const onUnauthorized = vi.fn();
    setUnauthorizedHandler(onUnauthorized);
    vi.mocked(globalThis.fetch).mockResolvedValue(response(401, {
      errors: { email: ['is invalid'] },
    }));

    await expect(agent.Auth.register(user.username, user.email, 'password')).rejects.toThrow('401');

    expect(onUnauthorized).not.toHaveBeenCalled();
  });

  it('does not send Authorization to the public tags endpoint', async () => {
    vi.mocked(globalThis.fetch).mockResolvedValue(response(200, { tags: ['testing'] }));

    await agent.Tags.getAll();

    expect(authorizationHeader()).toBeNull();
  });

  it('sends Authorization to optional article reads when a session exists', async () => {
    vi.mocked(globalThis.fetch).mockResolvedValue(response(200, {
      articles: [],
      articlesCount: 0,
    }));

    await agent.Articles.all(0);

    expect(authorizationHeader()).toBe('Token existing-token');
  });

  it('sends Authorization and invalidates on 401 for authenticated endpoints', async () => {
    const onUnauthorized = vi.fn();
    setUnauthorizedHandler(onUnauthorized);
    vi.mocked(globalThis.fetch).mockResolvedValue(response(401, {
      errors: { token: ['is invalid'] },
    }));

    await expect(agent.Auth.current()).rejects.toThrow('401');

    expect(authorizationHeader()).toBe('Token existing-token');
    expect(onUnauthorized).toHaveBeenCalledWith({ token: 'existing-token', generation: 7 });
  });

  it('does not invalidate an authenticated session on 403', async () => {
    const onUnauthorized = vi.fn();
    setUnauthorizedHandler(onUnauthorized);
    vi.mocked(globalThis.fetch).mockResolvedValue(response(403, {
      errors: { permission: ['is denied'] },
    }));

    await expect(agent.Auth.current()).rejects.toThrow('403');

    expect(onUnauthorized).not.toHaveBeenCalled();
  });

  it('propagates login body and AbortSignal without confusing them', async () => {
    const controller = new AbortController();
    vi.mocked(globalThis.fetch).mockResolvedValue(response(200, { user }));

    await agent.Auth.login(user.email, 'password', controller.signal);

    expect(globalThis.fetch).toHaveBeenCalledWith(
      expect.stringContaining('/users/login'),
      expect.objectContaining({
        body: JSON.stringify({ user: { email: user.email, password: 'password' } }),
        signal: controller.signal,
      }),
    );
  });
});