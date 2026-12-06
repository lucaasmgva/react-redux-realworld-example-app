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

const parseBody = async <TResponse>(response: Response): Promise<TResponse> => {
  const text = await response.text();
  return (text ? JSON.parse(text) : undefined) as TResponse;
};

const request = async <TResponse>(
  method: string,
  url: string,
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
  const responseBody = await parseBody<TResponse>(response);

  if (!response.ok) {
    throw new HttpError(response, responseBody);
  }

  return responseBody;
};

const del = <TResponse>(url: string): Promise<TResponse> =>
  request<TResponse>('DELETE', url);

const get = <TResponse>(url: string): Promise<TResponse> =>
  request<TResponse>('GET', url);

const post = <TResponse>(url: string, body?: unknown): Promise<TResponse> =>
  request<TResponse>('POST', url, body);

const put = <TResponse>(url: string, body?: unknown): Promise<TResponse> =>
  request<TResponse>('PUT', url, body);

const setToken = (nextToken: string | null) => {
  token = nextToken;
};

export default { del, get, post, put, setToken };