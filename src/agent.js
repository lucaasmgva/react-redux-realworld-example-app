import api from './api';

const encode = encodeURIComponent;

const Auth = {
  current: () =>
    api.get('/user'),
  login: (email, password) =>
    api.post('/users/login', { user: { email, password } }),
  register: (username, email, password) =>
    api.post('/users', { user: { username, email, password } }),
  save: user =>
    api.put('/user', { user })
};

const Tags = {
  getAll: () => api.get('/tags')
};

const limit = (count, p) => `limit=${count}&offset=${p ? p * count : 0}`;
const omitSlug = article => Object.assign({}, article, { slug: undefined })
const Articles = {
  all: page =>
    api.get(`/articles?${limit(10, page)}`),
  byAuthor: (author, page) =>
    api.get(`/articles?author=${encode(author)}&${limit(5, page)}`),
  byTag: (tag, page) =>
    api.get(`/articles?tag=${encode(tag)}&${limit(10, page)}`),
  del: slug =>
    api.del(`/articles/${slug}`),
  favorite: slug =>
    api.post(`/articles/${slug}/favorite`),
  favoritedBy: (author, page) =>
    api.get(`/articles?favorited=${encode(author)}&${limit(5, page)}`),
  feed: () =>
    api.get('/articles/feed?limit=10&offset=0'),
  get: slug =>
    api.get(`/articles/${slug}`),
  unfavorite: slug =>
    api.del(`/articles/${slug}/favorite`),
  update: article =>
    api.put(`/articles/${article.slug}`, { article: omitSlug(article) }),
  create: article =>
    api.post('/articles', { article })
};

const Comments = {
  create: (slug, comment) =>
    api.post(`/articles/${slug}/comments`, { comment }),
  delete: (slug, commentId) =>
    api.del(`/articles/${slug}/comments/${commentId}`),
  forArticle: slug =>
    api.get(`/articles/${slug}/comments`)
};

const Profile = {
  follow: username =>
    api.post(`/profiles/${username}/follow`),
  get: username =>
    api.get(`/profiles/${username}`),
  unfollow: username =>
    api.del(`/profiles/${username}/follow`)
};

export default {
  Articles,
  Auth,
  Comments,
  Profile,
  Tags,
  setToken: api.setToken
};
