import { z } from 'zod';
import api, { setUnauthorizedHandler } from './api';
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
  current: () => api.get<{ user: User }>('/user', z.object({ user: UserSchema })),
  login: (email: string, password: string) =>
    api.post<{ user: User }>('/users/login', z.object({ user: UserSchema }), {
      user: { email, password }
    }),
  register: (username: string, email: string, password: string) =>
    api.post<{ user: User }>('/users', z.object({ user: UserSchema }), {
      user: { username, email, password }
    }),
  save: (user: UserUpdate) =>
    api.put<{ user: User }>('/user', z.object({ user: UserSchema }), { user })
};

const Tags = {
  getAll: () => api.get<TagsResponse>('/tags', TagsResponseSchema)
};

const limit = (count: number, p: number | undefined) =>
  `limit=${count}&offset=${p ? p * count : 0}`;

const omitSlug = ({ slug: _slug, ...article }: ArticleUpdate): ArticleInput => article;

const Articles = {
  all: (page: number) =>
    api.get<ArticleListResponse>(
      `/articles?${limit(10, page)}`,
      ArticleListResponseSchema
    ),
  byAuthor: (author: string, page: number) =>
    api.get<ArticleListResponse>(
      `/articles?author=${encode(author)}&${limit(5, page)}`,
      ArticleListResponseSchema
    ),
  byTag: (tag: string, page: number) =>
    api.get<ArticleListResponse>(
      `/articles?tag=${encode(tag)}&${limit(10, page)}`,
      ArticleListResponseSchema
    ),
  del: (slug: string) => api.del<void>(`/articles/${slug}`, EmptyResponseSchema),
  favorite: (slug: string) =>
    api.post<{ article: Article }>(`/articles/${slug}/favorite`, z.object({ article: ArticleSchema })),
  favoritedBy: (author: string, page: number) =>
    api.get<ArticleListResponse>(
      `/articles?favorited=${encode(author)}&${limit(5, page)}`,
      ArticleListResponseSchema
    ),
  feed: () =>
    api.get<ArticleListResponse>(
      '/articles/feed?limit=10&offset=0',
      ArticleListResponseSchema
    ),
  get: (slug: string) => api.get<{ article: Article }>(`/articles/${slug}`, z.object({ article: ArticleSchema })),
  unfavorite: (slug: string) =>
    api.del<{ article: Article }>(`/articles/${slug}/favorite`, z.object({ article: ArticleSchema })),
  update: (article: ArticleUpdate) =>
    api.put<{ article: Article }>(
      `/articles/${article.slug}`,
      z.object({ article: ArticleSchema }),
      { article: omitSlug(article) }
    ),
  create: (article: ArticleInput) =>
    api.post<{ article: Article }>(
      '/articles',
      z.object({ article: ArticleSchema }),
      { article }
    )
};

const Comments = {
  create: (slug: string, comment: { body: string }) =>
    api.post<{ comment: Comment }>(
      `/articles/${slug}/comments`,
      z.object({ comment: CommentSchema }),
      { comment }
    ),
  delete: (slug: string, commentId: number) =>
    api.del<void>(
      `/articles/${slug}/comments/${commentId}`,
      EmptyResponseSchema
    ),
  forArticle: (slug: string) =>
    api.get<{ comments: Comment[] }>(
      `/articles/${slug}/comments`,
      z.object({ comments: z.array(CommentSchema) })
    )
};

const Profiles = {
  follow: (username: string) =>
    api.post<{ profile: Profile }>(`/profiles/${username}/follow`, z.object({ profile: ProfileSchema })),
  get: (username: string) =>
    api.get<{ profile: Profile }>(`/profiles/${username}`, z.object({ profile: ProfileSchema })),
  unfollow: (username: string) =>
    api.del<{ profile: Profile }>(`/profiles/${username}/follow`, z.object({ profile: ProfileSchema }))
};

export default {
  Articles,
  Auth,
  Comments,
  Profiles,
  Tags,
  setToken: api.setToken,
  setUnauthorizedHandler
};

export { Auth, Tags, Articles, Comments, Profiles };
export { setUnauthorizedHandler };
export type { Profile };