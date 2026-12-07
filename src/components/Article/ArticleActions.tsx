import { Link } from 'react-router';
import type { Article } from '../../lib/api-schemas';

interface ArticleActionsProps {
  article: Article;
  canModify: boolean;
  onDelete: () => void;
}

const ArticleActions = ({ article, canModify, onDelete }: ArticleActionsProps) => {
  if (canModify) {
    return (
      <span>

        <Link
          to={`/editor/${article.slug}`}
          className="btn btn-outline-secondary btn-sm">
          <i className="ion-edit"></i> Edit Article
        </Link>

        <button className="btn btn-outline-danger btn-sm" onClick={onDelete}>
          <i className="ion-trash-a"></i> Delete Article
        </button>

      </span>
    );
  }

  return (
    <span>
    </span>
  );
};

export default ArticleActions;
