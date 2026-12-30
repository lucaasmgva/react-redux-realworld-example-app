import ArticlePreview from './ArticlePreview';
import { useRef } from 'react';
import ListPagination from './ListPagination';
import type { UseQueryResult } from '@tanstack/react-query';
import type { ArticleListResponse } from '../lib/api-schemas';
import { QueryStatus } from './QueryStatus';

interface ArticleListProps {
  query: UseQueryResult<ArticleListResponse>;
  pageSize: number;
  currentPage: number;
  onSetPage: (page: number) => void;
}

const ArticleList = ({
  query,
  pageSize,
  currentPage,
  onSetPage
}: ArticleListProps) => {
  const results = useRef<HTMLDivElement>(null);
  return (
    <div ref={results} tabIndex={-1} role="region" aria-label={`Articles, page ${currentPage + 1}`}>
      <QueryStatus query={query} resource="articles" />
      {query.data?.articles.length === 0 && (
        <div className="article-preview">No articles are here... yet.</div>
      )}
      {
        query.data?.articles.map(article => {
          return (
            <ArticlePreview article={article} key={article.slug} />
          );
        })
      }

      <ListPagination
        articlesCount={query.data?.articlesCount ?? 0}
        pageSize={pageSize}
        currentPage={currentPage}
        onSetPage={page => {
          if (page !== currentPage) {
            onSetPage(page);
            results.current?.focus();
          }
        }} />
    </div>
  );
};

export default ArticleList;
