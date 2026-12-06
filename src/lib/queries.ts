import { queryOptions } from '@tanstack/react-query';
import type { Article } from './api-schemas';

export const articleKeys = {
  all: ['articles'] as const,
  detail: (slug: string) => ['article', slug] as const,
  list: (scope: string, value: string | null, page: number) =>
    ['articles', scope, value, page] as const
};

export const commentKeys = {
  list: (slug: string) => ['comments', slug] as const
};

export const profileKeys = {
  detail: (username: string) => ['profile', username] as const
};

export const tagKeys = {
  all: ['tags'] as const
};

export const articleListOptions = (scope: string, value: string | null, page: number) =>
  queryOptions({
    queryKey: articleKeys.list(scope, value, page),
    queryFn: async () => {
      // Placeholder - implemented in components
      return undefined;
    }
  });

export const articleDetailOptions = (slug: string) =>
  queryOptions({
    queryKey: articleKeys.detail(slug),
    queryFn: async () => {
      return undefined;
    }
  });

export const profileDetailOptions = (username: string) =>
  queryOptions({
    queryKey: profileKeys.detail(username),
    queryFn: async () => {
      return undefined;
    }
  });

export const commentsListOptions = (slug: string) =>
  queryOptions({
    queryKey: commentKeys.list(slug),
    queryFn: async () => {
      return undefined;
    }
  });

export const tagsAllOptions = queryOptions({
  queryKey: tagKeys.all,
  queryFn: async () => {
    return undefined;
  }
});

export function updateArticleCaches(
  queryClient: { setQueriesData: (args: { queryKey: readonly unknown[] }, updater: (prev: unknown) => unknown) => void; setQueryData: (key: readonly unknown[], value: unknown) => void },
  updatedArticle: Article
) {
  queryClient.setQueriesData({ queryKey: articleKeys.all }, (prev: unknown) => {
    if (!prev || !(prev as { articles?: Article[] }).articles) {
      return prev;
    }
    return {
      ...prev,
      articles: ((prev as { articles: Article[] }).articles).map(article =>
        article.slug === updatedArticle.slug ? updatedArticle : article)
    };
  });

  queryClient.setQueryData(articleKeys.detail(updatedArticle.slug), {
    article: updatedArticle
  });
}