import { z } from 'zod';
import api, { setUnauthorizedHandler, setSessionGeneration, getSessionGeneration, setAuthSnapshot, getAuthSnapshot } from './api';
import type {
  Article,
  ArticleInput,
  ArticleListResponse,
  Comment,
  Profile,
  TagsResponse,
  User
} from './api-schemas';
import {
  ArticleListResponseSchema,
  ArticleSchema,
  CommentSchema,
  EmptyResponseSchema,
  HttpErrorBodySchema,
  ProfileSchema,
  TagsResponseSchema,
  UserSchema
} from './api-schemas';

const encode = encodeURIComponent;

type UserUpdate = Partial<Pick<User, 'username' | 'email' | 'bio' | 'image'>> & {
  password?: string;
};

type ArticleUpdate = ArticleInput & Pick<Article, 'slug'>;

const Auth = {
  current: (signal?: AbortSignal) =>
    api.get<{ user: User }>('/user', z.object({ user: UserSchema }), undefined, signal),
  login: (email: string, password: string, signal?: AbortSignal) =>
    api.post<{ user: User }>('/users/login', z.object({ user: UserSchema }), {
      user: { email, password }
    }, signal),
  register: (username: string, email: string, password: string, signal?: AbortSignal) =>
    api.post<{ user: User }>('/users', z.object({ user: UserSchema }), {
      user: { username, email, password }
    }, signal),
  save: (user: UserUpdate, signal?: AbortSignal) =>
    api.put<{ user: User }>('/user', z.object({ user: UserSchema }), { user }, signal)
};

const Tags = {
  getAll: (signal?: AbortSignal) => api.get<TagsResponse>('/tags', TagsResponseSchema, undefined, signal)
};

const limit = (count: number, p: number | undefined) =>
  `limit=${count}&offset=${p ? p * count : 0}`;

const omitSlug = ({ slug: _slug, ...article }: ArticleUpdate): ArticleInput => article;

const Articles = {
  all: (page: number, signal?: AbortSignal) =>
    api.get<ArticleListResponse>(
      `/articles?${limit(10, page)}`,
      ArticleListResponseSchema,
      undefined,
      signal
    ),
  byAuthor: (author: string, page: number, signal?: AbortSignal) =>
    api.get<ArticleListResponse>(
      `/articles?author=${encode(author)}&${limit(5, page)}`,
      ArticleListResponseSchema,
      undefined,
      signal
    ),
  byTag: (tag: string, page: number, signal?: AbortSignal) =>
    api.get<ArticleListResponse>(
      `/articles?tag=${encode(tag)}&${limit(10, page)}`,
      ArticleListResponseSchema,
      undefined,
      signal
    ),
  del: (slug: string, signal?: AbortSignal) => api.del<void>(`/articles/${slug}`, EmptyResponseSchema, undefined, signal),
  favorite: (slug: string, signal?: AbortSignal) =>
    api.post<{ article: Article }>(`/articles/${slug}/favorite`, z.object({ article: ArticleSchema }), undefined, signal),
  favoritedBy: (author: string, page: number, signal?: AbortSignal) =>
    api.get<ArticleListResponse>(
      `/articles?favorited=${encode(author)}&${limit(5, page)}`,
      ArticleListResponseSchema,
      undefined,
      signal
    ),
  feed: (signal?: AbortSignal) =>
    api.get<ArticleListResponse>(
      '/articles/feed?limit=10&offset=0',
      ArticleListResponseSchema,
      undefined,
      signal
    ),
  get: (slug: string, signal?: AbortSignal) => api.get<{ article: Article }>(`/articles/${slug}`, z.object({ article: ArticleSchema }), undefined, signal),
  unfavorite: (slug: string, signal?: AbortSignal) =>
    api.del<{ article: Article }>(`/articles/${slug}/favorite`, z.object({ article: ArticleSchema }), undefined, signal),
  update: (article: ArticleUpdate, signal?: AbortSignal) =>
    api.put<{ article: Article }>(
      `/articles/${article.slug}`,
      z.object({ article: ArticleSchema }),
      { article: omitSlug(article) },
      signal
    ),
  create: (article: ArticleInput, signal?: AbortSignal) =>
    api.post<{ article: Article }>(
      '/articles',
      z.object({ article: ArticleSchema }),
      { article },
      signal
    )
};

const Comments = {
  create: (slug: string, comment: { body: string }, signal?: AbortSignal) =>
    api.post<{ comment: Comment }>(
      `/articles/${slug}/comments`,
      z.object({ comment: CommentSchema }),
      { comment },
      signal
    ),
  delete: (slug: string, commentId: number, signal?: AbortSignal) =>
    api.del<void>(
      `/articles/${slug}/comments/${commentId}`,
      EmptyResponseSchema,
      undefined,
      signal
    ),
  forArticle: (slug: string, signal?: AbortSignal) =>
    api.get<{ comments: Comment[] }>(
      `/articles/${slug}/comments`,
      z.object({ comments: z.array(CommentSchema) }),
      undefined,
      signal
    )
};

const Profiles = {
  follow: (username: string, signal?: AbortSignal) =>
    api.post<{ profile: Profile }>(`/profiles/${username}/follow`, z.object({ profile: ProfileSchema }), undefined, signal),
  get: (username: string, signal?: AbortSignal) =>
    api.get<{ profile: Profile }>(`/profiles/${username}`, z.object({ profile: ProfileSchema }), undefined, signal),
  unfollow: (username: string, signal?: AbortSignal) =>
    api.del<{ profile: Profile }>(`/profiles/${username}/follow`, z.object({ profile: ProfileSchema }), undefined, signal)
};

export default {
  Articles,
  Auth,
  Comments,
  Profiles,
  Tags,
  setToken: api.setToken,
  setUnauthorizedHandler,
  setSessionGeneration,
  getSessionGeneration,
  setAuthSnapshot
};

export { Auth, Tags, Articles, Comments, Profiles };
export { setUnauthorizedHandler };
export { setSessionGeneration };
export { getSessionGeneration };
export { setAuthSnapshot };
export { getAuthSnapshot };
export type { Profile };