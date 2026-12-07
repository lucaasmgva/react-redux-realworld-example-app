import ArticleActions from './ArticleActions';
import { Link } from 'react-router';
import type { Article } from '../../lib/api-schemas';

interface ArticleMetaProps {
  article: Article;
  canModify: boolean;
  onDelete: () => void;
}

const ArticleMeta = ({ article, canModify, onDelete }: ArticleMetaProps) => {
  return (
    <div className="article-meta">
      <Link to={`/@${article.author.username}`}>
        <img src={article.author.image ?? undefined} alt={article.author.username} />
      </Link>

      <div className="info">
        <Link to={`/@${article.author.username}`} className="author">
          {article.author.username}
        </Link>
        <span className="date">
          {new Date(article.createdAt).toDateString()}
        </span>
      </div>

      <ArticleActions
        canModify={canModify}
        article={article}
        onDelete={onDelete} />
    </div>
  );
};

export default ArticleMeta;
