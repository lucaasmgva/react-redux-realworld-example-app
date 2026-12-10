import { z } from 'zod';
import { HttpErrorBodySchema } from './api-schemas';

const configuredApiRoot: unknown = import.meta.env.VITE_API_URL;
const API_ROOT = typeof configuredApiRoot === 'string'
  ? configuredApiRoot
  : 'https://api.realworld.show/api';

let token: string | null = null;
let onUnauthorized: ((context: { token: string | null; generation: number } | null) => void) | null = null;
let sessionGeneration = 0;

export const setUnauthorizedHandler = (handler: ((context: { token: string | null; generation: number } | null) => void) | null) => {
  onUnauthorized = handler;
};

export const setAuthSnapshot = (nextToken: string | null, nextGeneration: number) => {
  token = nextToken;
  sessionGeneration = nextGeneration;
};

export const getAuthSnapshot = (): { token: string | null; generation: number } => ({
  token,
  generation: sessionGeneration
});

export const getSessionGeneration = (): number => sessionGeneration;

// Capture authentication context BEFORE sending the request.
// This ensures the token and generation used in this request are
// the same ones used to evaluate a potential HTTP 401, even if the
// global token has changed while the request was pending.
interface HttpErrorResponse {
  body: unknown;
}

type AuthPolicy = 'public' | 'optional' | 'authenticated';

interface RequestOptions {
  authPolicy: AuthPolicy;
  body?: unknown;
  signal?: AbortSignal;
}

class HttpError extends Error {
  response: HttpErrorResponse;
  status: number;

  constructor(response: Response, body: unknown) {
    super(`${response.status} ${response.statusText}`.trim());
    this.name = 'HttpError';
    this.response = { body };
    this.status = response.status;
  }
}

export class ResponseValidationError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'ResponseValidationError';
  }
}

const parseBody = async (response: Response): Promise<{ type: 'empty'; value: undefined } | { type: 'json'; value: unknown } | { type: 'invalid-json'; text: string }> => {
  const text = await response.text();
  if (!text) {
    return { type: 'empty', value: undefined };
  }
  try {
    return { type: 'json', value: JSON.parse(text) };
  } catch {
    return { type: 'invalid-json', text };
  }
};

const request = async <TResponse>(
  method: string,
  url: string,
  schema: z.ZodType<TResponse>,
  options: RequestOptions
): Promise<TResponse> => {
  // Capture authentication context BEFORE sending the request.
  // This ensures the token and generation used in this request are
  // the same ones used to evaluate a potential HTTP 401, even if the
  // global token has changed while the request was pending.
  const requestToken = token;
  const requestGeneration = sessionGeneration;

  const headers = new Headers();

  if (options.authPolicy !== 'public' && requestToken) {
    headers.set('authorization', `Token ${requestToken}`);
  }

  if (options.body !== undefined) {
    headers.set('content-type', 'application/json');
  }

  const response = await fetch(`${API_ROOT}${url}`, {
    body: options.body === undefined ? undefined : JSON.stringify(options.body),
    headers,
    method,
    signal: options.signal
  });

  if (!response.ok) {
    const parsedBody = await parseBody(response);
    const errorBody = parsedBody.type === 'json' ? parsedBody.value : parsedBody.type === 'invalid-json' ? parsedBody.text : undefined;
    const parsedError = HttpErrorBodySchema.safeParse(errorBody);
    if (response.status === 401 && options.authPolicy === 'authenticated' && requestToken) {
      onUnauthorized?.({ token: requestToken, generation: requestGeneration });
    }
    throw new HttpError(response, parsedError.success ? parsedError.data : errorBody);
  }

  const parsedBody = await parseBody(response);
  if (parsedBody.type === 'empty') {
    const validation = schema.safeParse(undefined);
    if (!validation.success) {
      throw new ResponseValidationError(
        `Response validation failed for ${response.url}: empty body is not valid for the expected schema`
      );
    }
    return validation.data;
  }
  if (parsedBody.type === 'invalid-json') {
    throw new ResponseValidationError(
      `Response validation failed for ${response.url}: invalid JSON in response body`
    );
  }
  try {
    return schema.parse(parsedBody.value);
  } catch (error) {
    throw new ResponseValidationError(
      `Response validation failed for ${response.url}: ${error instanceof Error ? error.message : String(error)}`
    );
  }
};

const del = <TResponse>(url: string, schema: z.ZodType<TResponse>, options: RequestOptions): Promise<TResponse> =>
  request<TResponse>('DELETE', url, schema, options);

const get = <TResponse>(url: string, schema: z.ZodType<TResponse>, options: RequestOptions): Promise<TResponse> =>
  request<TResponse>('GET', url, schema, options);

const post = <TResponse>(
  url: string,
  schema: z.ZodType<TResponse>,
  options: RequestOptions
): Promise<TResponse> => request<TResponse>('POST', url, schema, options);

const put = <TResponse>(
  url: string,
  schema: z.ZodType<TResponse>,
  options: RequestOptions
): Promise<TResponse> => request<TResponse>('PUT', url, schema, options);

const setToken = (nextToken: string | null) => {
  token = nextToken;
};

export { setToken };
export default { del, get, post, put, setToken };
export type { AuthPolicy, RequestOptions };