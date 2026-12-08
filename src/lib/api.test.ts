import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { z } from 'zod';
import api, { ResponseValidationError } from './api';
import { EmptyResponseSchema } from './api-schemas';

const API_ROOT = 'https://api.realworld.show/api';

const originalFetch = globalThis.fetch;
const authenticated = { authPolicy: 'authenticated' } as const;
const optional = { authPolicy: 'optional' } as const;
const publicRequest = { authPolicy: 'public' } as const;

beforeEach(() => {
  vi.restoreAllMocks();
  (globalThis.fetch as unknown) = vi.fn();
  api.setToken(null);
});

afterEach(() => {
  (globalThis.fetch as unknown) = originalFetch;
});

const mockFetch = (status: number, body: unknown, ok = status >= 200 && status < 300) => {
  // eslint-disable-next-line @typescript-eslint/no-misused-promises
  (globalThis.fetch as ReturnType<typeof vi.fn>).mockImplementation(async (_input: RequestInfo | URL, init?: RequestInit) => {
    if (init?.signal?.aborted) {
      throw Object.assign(new Error('The operation was aborted.'), { name: 'AbortError' });
    }
    return {
      ok,
      status,
      statusText: ok ? 'OK' : 'Error',
      url: API_ROOT,
      text: async () => (body === undefined ? '' : JSON.stringify(body)),
      json: async () => body
    } as Response;
  });
};

describe('api.request success paths', () => {
  it('GET returns parsed success body with envelope { user }', async () => {
    const user = { username: 'testuser', email: 't@e.com', token: 'tok', bio: null as string | null, image: null as string | null };
    mockFetch(200, { user });
    const userSchema = z.object({ username: z.string(), email: z.string(), token: z.string(), bio: z.string().nullable(), image: z.string().nullable() });
    const result = await api.get<{ user: typeof user }>('/user', z.object({ user: userSchema }), authenticated);
    expect(result).toEqual({ user });
  });

  it('POST returns parsed success body with envelope { article }', async () => {
    mockFetch(201, { article: { slug: 't', title: 'T' } });
    const result = await api.post<{ article: { slug: string; title: string } }>('/articles', z.object({ article: z.object({ slug: z.string(), title: z.string() }) }), {
      ...authenticated,
      body: { article: { slug: 't', title: 'T' } }
    });
    expect(result).toEqual({ article: { slug: 't', title: 'T' } });
  });

  it('DELETE with empty body (204) returns undefined', async () => {
    mockFetch(204, undefined, true);
    const result = await api.del<undefined>('/articles/t', EmptyResponseSchema, authenticated);
    expect(result).toBeUndefined();
  });

  it('GET list returns { articles, articlesCount }', async () => {
    mockFetch(200, { articles: [], articlesCount: 0 });
    const result = await api.get<{ articles: unknown[]; articlesCount: number }>('/articles', z.object({ articles: z.array(z.any()), articlesCount: z.number() }), optional);
    expect(result).toEqual({ articles: [], articlesCount: 0 });
  });
});

describe('api.request error paths', () => {
  it('401 throws HttpError with response.body.errors for apiErrors mapping', async () => {
    mockFetch(401, { errors: { token: ['is missing'] } });
    try {
      await api.get('/user', (() => {
        const userSchema = z.object({ username: z.string(), email: z.string(), token: z.string(), bio: z.string().nullable(), image: z.string().nullable() });
        return z.object({ user: userSchema });
      })(), authenticated);
      expect.fail('should have thrown');
    } catch (error: unknown) {
      if (error && typeof error === 'object' && 'response' in error) {
        const httpError = error as { response: { body: unknown }; status: number };
        expect(httpError.status).toBe(401);
        expect(httpError.response.body).toEqual({ errors: { token: ['is missing'] } });
      } else {
        expect.fail('expected HttpError');
      }
    }
  });

  it('422 throws HttpError with response.body.errors for apiErrors mapping', async () => {
    mockFetch(422, { errors: { email: ['has already been taken'] } });
    try {
      await api.post('/users', (() => {
        const userSchema = z.object({ username: z.string(), email: z.string(), token: z.string(), bio: z.string().nullable(), image: z.string().nullable() });
        return z.object({ user: userSchema });
      })(), {
        ...publicRequest,
        body: { user: { username: 'x', email: 'x@e.com', password: 'p' } }
      });
      expect.fail('should have thrown');
    } catch (error: unknown) {
      if (error && typeof error === 'object' && 'response' in error) {
        const httpError = error as { response: { body: unknown }; status: number };
        expect(httpError.status).toBe(422);
        expect(httpError.response.body).toEqual({ errors: { email: ['has already been taken'] } });
      } else {
        expect.fail('expected HttpError');
      }
    }
  });

  it('non-JSON error body (HTML 500) does not throw SyntaxError', async () => {
    (globalThis.fetch as ReturnType<typeof vi.fn>).mockResolvedValue({
      ok: false,
      status: 500,
      statusText: 'Internal Server Error',
      url: API_ROOT,
      text: async () => '<html><body>Internal Server Error</body></html>',
      json: async () => { throw new Error('not json'); }
    } as unknown as Response);
    try {
      await api.get('/user', (() => {
        const userSchema = z.object({ username: z.string(), email: z.string(), token: z.string(), bio: z.string().nullable(), image: z.string().nullable() });
        return z.object({ user: userSchema });
      })(), authenticated);
      expect.fail('should have thrown');
    } catch (error: unknown) {
      if (error && typeof error === 'object' && 'response' in error) {
        const httpError = error as { response: { body: unknown }; status: number };
        expect(httpError.status).toBe(500);
        expect(httpError.response.body).toBe('<html><body>Internal Server Error</body></html>');
      } else {
        expect.fail('expected HttpError, not SyntaxError');
      }
    }
  });
});

describe('ResponseValidationError', () => {
  it('throws when success body does not match schema', async () => {
    mockFetch(200, { not: 'a user' });
    try {
      await api.get<{ user: unknown }>('/user', (() => {
        const userSchema = z.object({ username: z.string(), email: z.string(), token: z.string(), bio: z.string().nullable(), image: z.string().nullable() });
        return z.object({ user: userSchema });
      })(), authenticated);
      expect.fail('should have thrown');
    } catch (error: unknown) {
      expect(error).toBeInstanceOf(ResponseValidationError);
      expect((error as Error).name).toBe('ResponseValidationError');
    }
  });
});

describe('api.request edge cases', () => {
  it('unexpected empty body (200) without schema accepting undefined throws', async () => {
    mockFetch(200, undefined, true);
    try {
      await api.get<{ user: unknown }>('/user', z.object({ user: z.object({}) }), authenticated);
      expect.fail('should have thrown');
    } catch (error: unknown) {
      expect(error).toBeInstanceOf(ResponseValidationError);
    }
  });

  it('aborted request throws AbortError', async () => {
    const controller = new AbortController();
    controller.abort();
    const fetchMock = vi.fn();
    (globalThis.fetch as unknown) = fetchMock;
    fetchMock.mockRejectedValueOnce(Object.assign(new Error('The operation was aborted.'), { name: 'AbortError' }));
    const userSchema = z.object({ username: z.string(), email: z.string(), token: z.string(), bio: z.string().nullable(), image: z.string().nullable() });
    await expect(api.get('/user', z.object({ user: userSchema }), {
      ...authenticated,
      signal: controller.signal
    })).rejects.toMatchObject({ name: 'AbortError' });
  });

  it('aborting a pending request rejects with AbortError', async () => {
    const controller = new AbortController();
    const fetchMock = vi.fn(async (_url: string, init?: RequestInit) => {
      return new Promise<Response>((_resolve, reject) => {
        if (init?.signal) {
          init.signal.addEventListener('abort', () => {
            reject(new DOMException('Aborted', 'AbortError'));
          });
          if (init.signal.aborted) {
            reject(new DOMException('Aborted', 'AbortError'));
            return;
          }
        }
      });
    });
    (globalThis.fetch as unknown) = fetchMock;

    const userSchema = z.object({ username: z.string(), email: z.string(), token: z.string(), bio: z.string().nullable(), image: z.string().nullable() });
    const promise = api.get('/user', z.object({ user: userSchema }), {
      ...authenticated,
      signal: controller.signal
    });

    // Confirmar que a requisição está pendente
    expect(fetchMock).toHaveBeenCalledWith(
      expect.stringContaining(API_ROOT),
      expect.objectContaining({ signal: controller.signal })
    );

    // Cancelar enquanto está pendente
    controller.abort();

    await expect(promise).rejects.toMatchObject({ name: 'AbortError' });
  });

  it('non-aborted pending request resolves normally', async () => {
    const controller = new AbortController();
    let pendingResolve: ((response: Response) => void) | null = null;
    const fetchMock = vi.fn(async () => {
      return new Promise<Response>((resolve) => {
        pendingResolve = resolve;
      });
    });
    (globalThis.fetch as unknown) = fetchMock;

    const userSchema = z.object({ username: z.string(), email: z.string(), token: z.string(), bio: z.string().nullable(), image: z.string().nullable() });
    const promise = api.get('/user', z.object({ user: userSchema }), {
      ...authenticated,
      signal: controller.signal
    });

    // Resolver normalmente sem cancelar
    pendingResolve!({
      ok: true,
      status: 200,
      statusText: 'OK',
      url: API_ROOT,
      text: async () => JSON.stringify({ user: { username: 'test', email: 't@e.com', token: 'tok', bio: null, image: null } }),
      json: async () => ({ user: { username: 'test', email: 't@e.com', token: 'tok', bio: null, image: null } })
    } as unknown as Response);

    const result = await promise;
    expect(result.user.username).toBe('test');
  });

  it('signal is propagated to fetch', async () => {
    const controller = new AbortController();
    const fetchMock = vi.fn();
    (globalThis.fetch as unknown) = fetchMock;
    fetchMock.mockResolvedValueOnce({
      ok: true,
      status: 200,
      statusText: 'OK',
      url: API_ROOT,
      text: async () => JSON.stringify({ user: { username: 'test', email: 't@e.com', token: 'tok', bio: null, image: null } }),
      json: async () => ({ user: { username: 'test', email: 't@e.com', token: 'tok', bio: null, image: null } })
    } as Response);
    const userSchema = z.object({ username: z.string(), email: z.string(), token: z.string(), bio: z.string().nullable(), image: z.string().nullable() });
    await api.get('/user', z.object({ user: userSchema }), {
      ...authenticated,
      signal: controller.signal
    });
    expect(fetchMock).toHaveBeenCalledWith(
      expect.stringContaining(API_ROOT),
      expect.objectContaining({ signal: controller.signal })
    );
  });

  it('network failure throws TypeError', async () => {
    (globalThis.fetch as ReturnType<typeof vi.fn>).mockRejectedValue(new TypeError('Failed to fetch'));
    try {
      await api.get('/user', z.object({ user: z.any() }), authenticated);
      expect.fail('should have thrown');
    } catch (error: unknown) {
      expect(error).toBeInstanceOf(TypeError);
    }
  });

  it('HTTP error without body throws HttpError with undefined body', async () => {
    (globalThis.fetch as ReturnType<typeof vi.fn>).mockResolvedValue({
      ok: false,
      status: 502,
      statusText: 'Bad Gateway',
      url: API_ROOT,
      text: async () => '',
      json: async () => { throw new Error('not json'); },
    } as unknown as Response);
    try {
      await api.get('/user', z.object({ user: z.any() }), authenticated);
      expect.fail('should have thrown');
    } catch (error: unknown) {
      if (error && typeof error === 'object' && 'response' in error) {
        const httpError = error as { response: { body: unknown }; status: number };
        expect(httpError.status).toBe(502);
        expect(httpError.response.body).toBeUndefined();
      } else {
        expect.fail('expected HttpError');
      }
    }
  });
});

describe('AbortSignal integration with TanStack Query', () => {
  it('cancelling a query aborts the fetch signal', async () => {
    const fetchMock = vi.fn(async (url: string, init?: RequestInit) => {
      return new Promise((resolve, reject) => {
        if (init?.signal) {
          init.signal.addEventListener('abort', () => {
            reject(new DOMException('Aborted', 'AbortError'));
          });
          if (init.signal.aborted) {
            reject(new DOMException('Aborted', 'AbortError'));
            return;
          }
        }
        // Never resolve - simulates a request that would hang without cancellation
      });
    });
    (globalThis.fetch as unknown) = fetchMock;

    const controller = new AbortController();
    const userSchema = z.object({ username: z.string(), email: z.string(), token: z.string(), bio: z.string().nullable(), image: z.string().nullable() });

    // Start a request that will be cancelled
    const promise = api.get('/user', z.object({ user: userSchema }), {
      ...authenticated,
      signal: controller.signal
    });

    // Confirm signal was propagated to fetch
    expect(fetchMock).toHaveBeenCalledWith(
      expect.stringContaining(API_ROOT),
      expect.objectContaining({ signal: controller.signal })
    );

    // Cancel the query (simulating TanStack Query cancellation)
    controller.abort();

    await expect(promise).rejects.toMatchObject({ name: 'AbortError' });
  });
});