import api from './api';

export interface User {
  username: string;
  email: string;
  token: string;
  bio: string | null;
  image: string | null;
}

export interface Profile {
  username: string;
  bio: string | null;
  image: string | null;
  following: boolean;
}

export interface Comment {
  id: number;
  body: string;
  createdAt: string;
  author: User;
}

export interface Article {
  slug: string;
  title: string;
  description: string;
  body: string;
  tagList: string[];
  createdAt: string;
  updatedAt: string;
  favorited: boolean;
  favoritesCount: number;
  author: User;
}

export interface ArticleListResponse {
  articles: Article[];
  articlesCount: number;
}

export interface TagsResponse {
  tags: string[];
}

export interface ArticleInput {
  title: string;
  description: string;
  body: string;
  tagList?: string[];
}

const encode = encodeURIComponent;

const Auth = {
  current: () => api.get<User>('/user'),
  login: (email: string, password: string) =>
    api.post<{ user: User }>('/users/login', { user: { email, password } }),
  register: (username: string, email: string, password: string) =>
    api.post<{ user: User }>('/users', { user: { username, email, password } }),
  save: (user: Partial<User>) => api.put<{ user: User }>('/user', { user })
};

const Tags = {
  getAll: () => api.get<TagsResponse>('/tags')
};

const limit = (count: number, p: number | undefined) =>
  `limit=${count}&offset=${p ? p * count : 0}`;

const omitSlug = (article: Article) => ({ ...article, slug: undefined });

const Articles = {
  all: (page: number) => api.get<ArticleListResponse>(`/articles?${limit(10, page)}`),
  byAuthor: (author: string, page: number) =>
    api.get<ArticleListResponse>(`/articles?author=${encode(author)}&${limit(5, page)}`),
  byTag: (tag: string, page: number) =>
    api.get<ArticleListResponse>(`/articles?tag=${encode(tag)}&${limit(10, page)}`),
  del: (slug: string) => api.del<Article>(`/articles/${slug}`),
  favorite: (slug: string) => api.post<Article>(`/articles/${slug}/favorite`),
  favoritedBy: (author: string, page: number) =>
    api.get<ArticleListResponse>(`/articles?favorited=${encode(author)}&${limit(5, page)}`),
  feed: () => api.get<ArticleListResponse>('/articles/feed?limit=10&offset=0'),
  get: (slug: string) => api.get<Article>(`/articles/${slug}`),
  unfavorite: (slug: string) => api.del<Article>(`/articles/${slug}/favorite`),
  update: (article: Article) =>
    api.put<{ article: Article }>(`/articles/${article.slug}`, {
      article: omitSlug(article)
    }),
  create: (article: ArticleInput) => api.post<{ article: Article }>('/articles', { article })
};

const Comments = {
  create: (slug: string, comment: { body: string }) =>
    api.post<{ comment: Comment }>(`/articles/${slug}/comments`, { comment }),
  delete: (slug: string, commentId: number) =>
    api.del<Comment>(`/articles/${slug}/comments/${commentId}`),
  forArticle: (slug: string) => api.get<{ comments: Comment[] }>(`/articles/${slug}/comments`)
};

const Profile = {
  follow: (username: string) => api.post<Profile>(`/profiles/${username}/follow`),
  get: (username: string) => api.get<Profile>(`/profiles/${username}`),
  unfollow: (username: string) => api.del<Profile>(`/profiles/${username}/follow`)
};

export default {
  Articles,
  Auth,
  Comments,
  Profile,
  Tags,
  setToken: api.setToken
};

export { Auth, Tags, Articles, Comments, Profile };