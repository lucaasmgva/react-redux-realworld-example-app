import superagentPromise from 'superagent-promise';
import superagentClient, {
  type Request,
  type Response,
} from 'superagent';

const superagent = superagentPromise(superagentClient, globalThis.Promise);

const API_ROOT = import.meta.env.VITE_API_URL || 'https://api.realworld.show/api';

let token: string | null = null;

const tokenPlugin = (request: Request) => {
  if (token) {
    request.set('authorization', `Token ${token}`);
  }
};

const responseBody = <TResponse>(response: Response) =>
  response.body as TResponse;

const del = <TResponse>(url: string): Promise<TResponse> =>
  superagent
    .del(`${API_ROOT}${url}`)
    .use(tokenPlugin)
    .then(responseBody<TResponse>);

const get = <TResponse>(url: string): Promise<TResponse> =>
  superagent
    .get(`${API_ROOT}${url}`)
    .use(tokenPlugin)
    .then(responseBody<TResponse>);

const post = <TResponse>(url: string, body?: unknown): Promise<TResponse> =>
  superagent
    .post(`${API_ROOT}${url}`, body)
    .use(tokenPlugin)
    .then(responseBody<TResponse>);

const put = <TResponse>(url: string, body?: unknown): Promise<TResponse> =>
  superagent
    .put(`${API_ROOT}${url}`, body)
    .use(tokenPlugin)
    .then(responseBody<TResponse>);

const setToken = (nextToken: string | null) => {
  token = nextToken;
};

export default { del, get, post, put, setToken };