import { describe, it, expect } from 'vitest';
import {
  UserSchema,
  ProfileSchema,
  CommentSchema,
  ArticleSchema,
  ArticleListItemSchema,
  ArticleListResponseSchema,
  TagsResponseSchema,
  ArticleInputSchema,
  EmptyResponseSchema,
  HttpErrorBodySchema
} from './api-schemas';

describe('schemas with real backend response shapes', () => {
  it('UserSchema matches login/register/current/save response', () => {
    const user = UserSchema.parse({
      username: 'testuser',
      email: 'test@example.com',
      token: 'fake-token',
      bio: null,
      image: null
    });
    expect(user.username).toBe('testuser');
    expect(user.email).toBe('test@example.com');
    expect(user.token).toBe('fake-token');
  });

  it('ProfileSchema matches author in article/comment (no email/token)', () => {
    const profile = ProfileSchema.parse({
      username: 'author',
      bio: null,
      image: null,
      following: false
    });
    expect(profile.username).toBe('author');
    expect(profile.bio).toBeNull();
    expect(profile.image).toBeNull();
    expect(profile.following).toBe(false);
  });

  it('CommentSchema uses ProfileSchema for author (not UserSchema)', () => {
    const comment = CommentSchema.parse({
      id: 1,
      body: 'Nice article',
      createdAt: '2026-01-01T00:00:00Z',
      author: { username: 'author', bio: null, image: null, following: false }
    });
    expect(comment.author.username).toBe('author');
    expect('email' in comment.author).toBe(false);
    expect('token' in comment.author).toBe(false);
  });

  it('ArticleSchema uses ProfileSchema for author (not UserSchema)', () => {
    const article = ArticleSchema.parse({
      slug: 'test-article',
      title: 'Test',
      description: 'Desc',
      body: 'Body',
      tagList: ['tag1'],
      createdAt: '2026-01-01T00:00:00Z',
      updatedAt: '2026-01-01T00:00:00Z',
      favorited: false,
      favoritesCount: 0,
      author: { username: 'author', bio: null, image: null, following: false }
    });
    expect(article.slug).toBe('test-article');
    expect(article.author.username).toBe('author');
    expect('email' in article.author).toBe(false);
    expect('token' in article.author).toBe(false);
  });

  it('ArticleListResponseSchema matches list response', () => {
    const list = ArticleListResponseSchema.parse({
      articles: [],
      articlesCount: 0
    });
    expect(list.articles).toEqual([]);
    expect(list.articlesCount).toBe(0);
  });

  it('ArticleListItemSchema accepts real list items without body', () => {
    const article = ArticleListItemSchema.parse({
      slug: 'listed-article',
      title: 'Listed article',
      description: 'Description',
      tagList: ['migration'],
      createdAt: '2026-01-01T00:00:00Z',
      updatedAt: '2026-01-01T00:00:00Z',
      favorited: false,
      favoritesCount: 0,
      author: { username: 'author', bio: null, image: null, following: false }
    });

    expect(article.body).toBe('');
  });

  it('TagsResponseSchema matches tags response', () => {
    const tags = TagsResponseSchema.parse({ tags: ['tag1', 'tag2'] });
    expect(tags.tags).toEqual(['tag1', 'tag2']);
  });

  it('ArticleInputSchema matches create/update input', () => {
    const input = ArticleInputSchema.parse({
      title: 'Test',
      description: 'Desc',
      body: 'Body',
      tagList: ['tag1']
    });
    expect(input.title).toBe('Test');
  });

  it('HttpErrorBodySchema matches 422/401 error bodies', () => {
    const body = HttpErrorBodySchema.parse({
      errors: { email: ['has already been taken'], password: ['too short'] }
    });
    expect(body.errors).toEqual({ email: ['has already been taken'], password: ['too short'] });

    const empty = HttpErrorBodySchema.parse({});
    expect(empty.errors).toBeUndefined();
  });

  it('EmptyResponseSchema matches empty DELETE responses', () => {
    expect(EmptyResponseSchema.parse(undefined)).toBeUndefined();
    expect(() => EmptyResponseSchema.parse({})).toThrow();
  });
});