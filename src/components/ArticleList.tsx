import ArticlePreview from './ArticlePreview';
import ListPagination from './ListPagination';
import type { ArticleListItem } from '../lib/api-schemas';

interface ArticleListProps {
  articles?: ArticleListItem[];
  articlesCount?: number;
  currentPage: number;
  onSetPage: (page: number) => void;
}

const ArticleList = ({
  articles,
  articlesCount,
  currentPage,
  onSetPage
}: ArticleListProps) => {
  if (!articles) {
    return (
      <div className="article-preview">Loading...</div>
    );
  }

  if (articles.length === 0) {
    return (
      <div className="article-preview">
        No articles are here... yet.
      </div>
    );
  }

  return (
    <div>
      {
        articles.map(article => {
          return (
            <ArticlePreview article={article} key={article.slug} />
          );
        })
      }

      <ListPagination
        articlesCount={articlesCount ?? 0}
        currentPage={currentPage}
        onSetPage={onSetPage} />
    </div>
  );
};

export default ArticleList;
