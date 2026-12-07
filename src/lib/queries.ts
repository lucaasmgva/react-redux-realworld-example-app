import type { Article } from './api-schemas';

export const articleKeys = {
  all: ['articles'] as const,
  detail: (slug: string | undefined) => ['article', slug] as const,
  list: (scope: string, value: string | null, page: number) =>
    ['articles', scope, value, page] as const
};

export const commentKeys = {
  list: (slug: string | undefined) => ['comments', slug] as const
};

export const profileKeys = {
  detail: (username: string | null) => ['profile', username] as const
};

export const tagKeys = {
  all: ['tags'] as const
};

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