import { Link } from 'react-router';
import agent from '../lib/agent';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { updateArticleCaches } from '../lib/queries';
import { useId } from 'react';
import { useSession } from '../hooks/session';
import type { ArticleListItem } from '../lib/api-schemas';

const FAVORITED_CLASS = 'btn btn-sm btn-primary';
const NOT_FAVORITED_CLASS = 'btn btn-sm btn-outline-primary';

interface ArticlePreviewProps {
  article: ArticleListItem;
}

const ArticlePreview = ({ article }: ArticlePreviewProps) => {
  const queryClient = useQueryClient();
  const { token } = useSession();
  const countId = useId();
  const favoriteMutation = useMutation({
    mutationFn: () => article.favorited ?
      agent.Articles.unfavorite(article.slug) :
      agent.Articles.favorite(article.slug),
    onSuccess: payload => updateArticleCaches(queryClient, payload.article)
  });
  const favoriteButtonClass = article.favorited ?
    FAVORITED_CLASS :
    NOT_FAVORITED_CLASS;

  const heart = <i className="ion-heart" aria-hidden="true"></i>;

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

        <div className="pull-xs-right favorite-control">
          {token ? (
            <button type="button" className={favoriteButtonClass}
              aria-label={`Favorite: ${article.title}`} aria-describedby={countId}
              aria-pressed={article.favorited} aria-disabled={favoriteMutation.isPending}
              onClick={() => { if (!favoriteMutation.isPending) favoriteMutation.mutate(); }}>
              {heart}
            </button>
          ) : (
            <Link to="/login" className={NOT_FAVORITED_CLASS}
              aria-label={`Sign in to favorite: ${article.title}`} aria-describedby={countId}>
              {heart}
            </Link>
          )}
          <span id={countId} className="favorite-count">
            {article.favoritesCount}<span className="sr-only"> {article.favoritesCount === 1 ? 'favorite' : 'favorites'}</span>
          </span>
        </div>
      </div>
      {favoriteMutation.isError && <p role="alert">Could not update favorite. Try again.</p>}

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
