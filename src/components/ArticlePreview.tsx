import { Link } from 'react-router';
import agent from '../lib/agent';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { updateArticleCaches } from '../lib/queries';
import type { MouseEvent } from 'react';
import type { ArticleListItem } from '../lib/api-schemas';

const FAVORITED_CLASS = 'btn btn-sm btn-primary';
const NOT_FAVORITED_CLASS = 'btn btn-sm btn-outline-primary';

interface ArticlePreviewProps {
  article: ArticleListItem;
}

const ArticlePreview = ({ article }: ArticlePreviewProps) => {
  const queryClient = useQueryClient();
  const favoriteMutation = useMutation({
    mutationFn: () => article.favorited ?
      agent.Articles.unfavorite(article.slug) :
      agent.Articles.favorite(article.slug),
    onSuccess: payload => updateArticleCaches(queryClient, payload.article)
  });
  const favoriteButtonClass = article.favorited ?
    FAVORITED_CLASS :
    NOT_FAVORITED_CLASS;

  const handleClick = (ev: MouseEvent<HTMLButtonElement>) => {
    ev.preventDefault();
    favoriteMutation.mutate();
  };

  return (
    <div className="article-preview">
      <div className="article-meta">
        <Link to={`/@${article.author.username}`}>
          <img src={article.author.image ?? undefined} alt={article.author.username} />
        </Link>

        <div className="info">
          <Link className="author" to={`/@${article.author.username}`}>
            {article.author.username}
          </Link>
          <span className="date">
            {new Date(article.createdAt).toDateString()}
          </span>
        </div>

        <div className="pull-xs-right">
          <button className={favoriteButtonClass} onClick={handleClick}>
            <i className="ion-heart"></i> {article.favoritesCount}
          </button>
        </div>
      </div>

      <Link to={`/article/${article.slug}`} className="preview-link">
        <h1>{article.title}</h1>
        <p>{article.description}</p>
        <span>Read more...</span>
        <ul className="tag-list">
          {
            article.tagList.map(tag => {
              return (
                <li className="tag-default tag-pill tag-outline" key={tag}>
                  {tag}
                </li>
              )
            })
          }
        </ul>
      </Link>
    </div>
  );
};

export default ArticlePreview;
