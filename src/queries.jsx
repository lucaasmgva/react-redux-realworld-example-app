const articleKeys = {
  all: ['articles'],
  detail: slug => ['article', slug],
  list: (scope, value, page) => ['articles', scope, value || null, page]
};

const commentKeys = {
  list: slug => ['comments', slug]
};

const profileKeys = {
  detail: username => ['profile', username]
};

const tagKeys = {
  all: ['tags']
};

const updateArticleCaches = (queryClient, updatedArticle) => {
  queryClient.setQueriesData({ queryKey: articleKeys.all }, payload => {
    if (!payload || !payload.articles) {
      return payload;
    }

    return {
      ...payload,
      articles: payload.articles.map(article =>
        article.slug === updatedArticle.slug ? updatedArticle : article)
    };
  });

  queryClient.setQueryData(
    articleKeys.detail(updatedArticle.slug),
    { article: updatedArticle }
  );
};

export {
  articleKeys,
  commentKeys,
  profileKeys,
  tagKeys,
  updateArticleCaches
};