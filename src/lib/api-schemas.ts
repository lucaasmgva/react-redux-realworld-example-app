import { z } from 'zod';

export const UserSchema = z.object({
  username: z.string(),
  email: z.string(),
  token: z.string(),
  bio: z.string().nullable(),
  image: z.string().nullable()
});

export const ProfileSchema = z.object({
  username: z.string(),
  bio: z.string().nullable(),
  image: z.string().nullable(),
  following: z.boolean()
});

export const CommentSchema = z.object({
  id: z.number(),
  body: z.string(),
  createdAt: z.string(),
  author: ProfileSchema
});

export const ArticleSchema = z.object({
  slug: z.string(),
  title: z.string(),
  description: z.string(),
  body: z.string(),
  tagList: z.array(z.string()),
  createdAt: z.string(),
  updatedAt: z.string(),
  favorited: z.boolean(),
  favoritesCount: z.number(),
  author: ProfileSchema
});

export const ArticleListItemSchema = ArticleSchema.extend({
  body: z.string().default('')
});

export const ArticleListResponseSchema = z.object({
  articles: z.array(ArticleListItemSchema),
  articlesCount: z.number()
});

export const TagsResponseSchema = z.object({
  tags: z.array(z.string())
});

export const EmptyResponseSchema = z.undefined();

export const ArticleInputSchema = z.object({
  title: z.string(),
  description: z.string(),
  body: z.string(),
  tagList: z.array(z.string()).optional()
});

export const HttpErrorBodySchema = z.object({
  errors: z.record(z.string(), z.array(z.string())).optional()
});

export type User = z.infer<typeof UserSchema>;
export type Profile = z.infer<typeof ProfileSchema>;
export type Comment = z.infer<typeof CommentSchema>;
export type Article = z.infer<typeof ArticleSchema>;
export type ArticleListItem = z.infer<typeof ArticleListItemSchema>;
export type ArticleListResponse = z.infer<typeof ArticleListResponseSchema>;
export type TagsResponse = z.infer<typeof TagsResponseSchema>;
export type ArticleInput = z.infer<typeof ArticleInputSchema>;
export type HttpErrorBody = z.infer<typeof HttpErrorBodySchema>;