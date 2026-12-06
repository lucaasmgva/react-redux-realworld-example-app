import { z } from 'zod';
import {
  ArticleListResponseSchema,
  ArticleSchema,
  CommentSchema,
  HttpErrorBodySchema,
  ProfileSchema,
  TagsResponseSchema,
  UserSchema
} from './api-schemas';

const API_ROOT = import.meta.env.VITE_API_URL || 'https://api.realworld.show/api';

let token: string | null = null;

interface HttpErrorResponse {
  body: unknown;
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

const parseBody = async (response: Response): Promise<unknown> => {
  const text = await response.text();
  if (!text) {
    return undefined;
  }
  try {
    return JSON.parse(text);
  } catch {
    // Corpo não-JSON (ex.: HTML de 500/502): trata como corpo indefinido.
    return undefined;
  }
};

const parseSuccessBody = async <TResponse>(
  response: Response,
  schema: z.ZodType<TResponse>
): Promise<TResponse> => {
  const body = await parseBody(response);
  try {
    return schema.parse(body);
  } catch (error) {
    throw new ResponseValidationError(
      `Response validation failed for ${response.url}: ${error instanceof Error ? error.message : String(error)}`
    );
  }
};

const request = async <TResponse>(
  method: string,
  url: string,
  schema: z.ZodType<TResponse>,
  body?: unknown
): Promise<TResponse> => {
  const headers = new Headers();

  if (token) {
    headers.set('authorization', `Token ${token}`);
  }

  if (body !== undefined) {
    headers.set('content-type', 'application/json');
  }

  const response = await fetch(`${API_ROOT}${url}`, {
    body: body === undefined ? undefined : JSON.stringify(body),
    headers,
    method
  });

  if (!response.ok) {
    const errorBody = await parseBody(response);
    const parsedError = HttpErrorBodySchema.safeParse(errorBody);
    throw new HttpError(response, parsedError.success ? parsedError.data : errorBody);
  }

  return parseSuccessBody(response, schema);
};

const del = <TResponse>(url: string, schema: z.ZodType<TResponse>): Promise<TResponse> =>
  request<TResponse>('DELETE', url, schema);

const get = <TResponse>(url: string, schema: z.ZodType<TResponse>): Promise<TResponse> =>
  request<TResponse>('GET', url, schema);

const post = <TResponse>(
  url: string,
  schema: z.ZodType<TResponse>,
  body?: unknown
): Promise<TResponse> => request<TResponse>('POST', url, schema, body);

const put = <TResponse>(
  url: string,
  schema: z.ZodType<TResponse>,
  body?: unknown
): Promise<TResponse> => request<TResponse>('PUT', url, schema, body);

const setToken = (nextToken: string | null) => {
  token = nextToken;
};

export default { del, get, post, put, setToken };