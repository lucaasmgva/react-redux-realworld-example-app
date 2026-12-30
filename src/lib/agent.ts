import { z } from 'zod';
import api, { setUnauthorizedHandler, getSessionGeneration, setAuthSnapshot, getAuthSnapshot } from './api';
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
    api.get<{ user: User }>('/user', z.object({ user: UserSchema }), {
      authPolicy: 'authenticated',
      signal
    }),
  login: (email: string, password: string, signal?: AbortSignal) =>
    api.post<{ user: User }>('/users/login', z.object({ user: UserSchema }), {
      authPolicy: 'public',
      body: { user: { email, password } },
      signal
    }),
  register: (username: string, email: string, password: string, signal?: AbortSignal) =>
    api.post<{ user: User }>('/users', z.object({ user: UserSchema }), {
      authPolicy: 'public',
      body: { user: { username, email, password } },
      signal
    }),
  save: (user: UserUpdate, signal?: AbortSignal) =>
    api.put<{ user: User }>('/user', z.object({ user: UserSchema }), {
      authPolicy: 'authenticated',
      body: { user },
      signal
    })
};

const Tags = {
  getAll: (signal?: AbortSignal) => api.get<TagsResponse>('/tags', TagsResponseSchema, {
    authPolicy: 'public',
    signal
  })
};

export const pageSize = { home: 10, profile: 5 } as const;

const limit = (count: number, page: number) =>
  `limit=${count}&offset=${page * count}`;

const omitSlug = (article: ArticleUpdate): ArticleInput => {
  const { slug, ...articleInput } = article;
  void slug;
  return articleInput;
};

const Articles = {
  all: (page: number, signal?: AbortSignal) =>
    api.get<ArticleListResponse>(
      `/articles?${limit(pageSize.home, page)}`,
      ArticleListResponseSchema,
      { authPolicy: 'optional', signal }
    ),
  byAuthor: (author: string, page: number, signal?: AbortSignal) =>
    api.get<ArticleListResponse>(
      `/articles?author=${encode(author)}&${limit(pageSize.profile, page)}`,
      ArticleListResponseSchema,
      { authPolicy: 'optional', signal }
    ),
  byTag: (tag: string, page: number, signal?: AbortSignal) =>
    api.get<ArticleListResponse>(
      `/articles?tag=${encode(tag)}&${limit(pageSize.home, page)}`,
      ArticleListResponseSchema,
      { authPolicy: 'optional', signal }
    ),
  del: (slug: string, signal?: AbortSignal) => api.del<void>(`/articles/${slug}`, EmptyResponseSchema, {
    authPolicy: 'authenticated',
    signal
  }),
  favorite: (slug: string, signal?: AbortSignal) =>
    api.post<{ article: Article }>(`/articles/${slug}/favorite`, z.object({ article: ArticleSchema }), {
      authPolicy: 'authenticated',
      signal
    }),
  favoritedBy: (author: string, page: number, signal?: AbortSignal) =>
    api.get<ArticleListResponse>(
      `/articles?favorited=${encode(author)}&${limit(pageSize.profile, page)}`,
      ArticleListResponseSchema,
      { authPolicy: 'optional', signal }
    ),
  feed: (page: number, signal?: AbortSignal) =>
    api.get<ArticleListResponse>(
      `/articles/feed?${limit(pageSize.home, page)}`,
      ArticleListResponseSchema,
      { authPolicy: 'authenticated', signal }
    ),
  get: (slug: string, signal?: AbortSignal) => api.get<{ article: Article }>(`/articles/${slug}`, z.object({ article: ArticleSchema }), {
    authPolicy: 'optional',
    signal
  }),
  unfavorite: (slug: string, signal?: AbortSignal) =>
    api.del<{ article: Article }>(`/articles/${slug}/favorite`, z.object({ article: ArticleSchema }), {
      authPolicy: 'authenticated',
      signal
    }),
  update: (article: ArticleUpdate, signal?: AbortSignal) =>
    api.put<{ article: Article }>(
      `/articles/${article.slug}`,
      z.object({ article: ArticleSchema }),
      {
        authPolicy: 'authenticated',
        body: { article: omitSlug(article) },
        signal
      }
    ),
  create: (article: ArticleInput, signal?: AbortSignal) =>
    api.post<{ article: Article }>(
      '/articles',
      z.object({ article: ArticleSchema }),
      { authPolicy: 'authenticated', body: { article }, signal }
    )
};

const Comments = {
  create: (slug: string, comment: { body: string }, signal?: AbortSignal) =>
    api.post<{ comment: Comment }>(
      `/articles/${slug}/comments`,
      z.object({ comment: CommentSchema }),
      { authPolicy: 'authenticated', body: { comment }, signal }
    ),
  delete: (slug: string, commentId: number, signal?: AbortSignal) =>
    api.del<void>(
      `/articles/${slug}/comments/${commentId}`,
      EmptyResponseSchema,
      { authPolicy: 'authenticated', signal }
    ),
  forArticle: (slug: string, signal?: AbortSignal) =>
    api.get<{ comments: Comment[] }>(
      `/articles/${slug}/comments`,
      z.object({ comments: z.array(CommentSchema) }),
      { authPolicy: 'optional', signal }
    )
};

const Profiles = {
  follow: (username: string, signal?: AbortSignal) =>
    api.post<{ profile: Profile }>(`/profiles/${username}/follow`, z.object({ profile: ProfileSchema }), {
      authPolicy: 'authenticated',
      signal
    }),
  get: (username: string, signal?: AbortSignal) =>
    api.get<{ profile: Profile }>(`/profiles/${username}`, z.object({ profile: ProfileSchema }), {
      authPolicy: 'optional',
      signal
    }),
  unfollow: (username: string, signal?: AbortSignal) =>
    api.del<{ profile: Profile }>(`/profiles/${username}/follow`, z.object({ profile: ProfileSchema }), {
      authPolicy: 'authenticated',
      signal
    })
};

export default {
  Articles,
  Auth,
  Comments,
  Profiles,
  Tags,
  setToken: api.setToken,
  setUnauthorizedHandler,
  getSessionGeneration,
  setAuthSnapshot,
  getAuthSnapshot
};

export { setUnauthorizedHandler };
export { getSessionGeneration };
export { setAuthSnapshot };
export { getAuthSnapshot };
export type { Profile };