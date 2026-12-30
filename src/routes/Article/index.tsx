import ArticleMeta from '../../components/Article/ArticleMeta';
import { isMissing, NotFound, QueryStatus } from '../../components/QueryStatus';
import CommentContainer from '../../components/Article/CommentContainer';
import { useEffect, useState } from 'react';
import agent from '../../lib/agent';
import { useMutation, useQuery, useQueryClient, type UseQueryResult } from '@tanstack/react-query';
import { useNavigate, useParams } from 'react-router';
import { articleKeys, commentKeys } from '../../lib/queries';
import { apiErrors } from '../../lib/errors';
import { PageTitle } from '../../lib/title';
import { useSession } from '../../hooks/session';
import type { Article, Comment, User } from '../../lib/api-schemas';

interface ArticleBodyProps {
  body: string;
}

interface ArticleViewProps {
  article?: Article;
  commentErrors: ReturnType<typeof apiErrors>;
  commentsQuery: UseQueryResult<CommentsPayload>;
  currentUser: User | null;
  onAddComment: (body: string) => void;
  onDeleteArticle: () => void;
  onDeleteComment: (commentId: number) => void;
}

interface CommentsPayload {
  comments: Comment[];
}

const ArticleBody = ({ body }: ArticleBodyProps) => {
  const [markup, setMarkup] = useState('');

  useEffect(() => {
    let isCurrent = true;

    void Promise.all([import('marked'), import('dompurify')]).then(async ([{ marked }, { default: DOMPurify }]) => {
      setMarkup('');
      const html = await marked.parse(body);
      if (isCurrent) {
        setMarkup(DOMPurify.sanitize(html));
      }
    });

    return () => {
      isCurrent = false;
    };
  }, [body]);

  return <div dangerouslySetInnerHTML={{ __html: markup }}></div>;
};

const ArticleView = ({
  article,
  commentErrors,
  commentsQuery,
  currentUser,
  onAddComment,
  onDeleteArticle,
  onDeleteComment
}: ArticleViewProps) => {
  if (!article) {
    return null;
  }

  const canModify = Boolean(currentUser &&
    currentUser.username === article.author.username);

  return (
    <div className="article-page">
      <div className="banner">
        <div className="container">
          <h1>{article.title}</h1>
          <ArticleMeta
            article={article}
            canModify={canModify}
              onDelete={onDeleteArticle} />
        </div>
      </div>

      <div className="container page">
        <div className="row article-content">
          <div className="col-xs-12">
            <ArticleBody body={article.body} />
            <ul className="tag-list">
              {article.tagList.map(tag => (
                <li className="tag-default tag-pill tag-outline" key={tag}>
                  {tag}
                </li>
              ))}
            </ul>
          </div>
        </div>

        <hr />
        <div className="article-actions"></div>
        <QueryStatus query={commentsQuery} resource="comments" />
        <div className="row">
          <CommentContainer
            comments={commentsQuery.data?.comments ?? []}
            currentUser={currentUser}
            errors={commentErrors}
            onDelete={onDeleteComment}
            onSubmit={onAddComment} />
        </div>
      </div>
    </div>
  );
};

const ArticleRoute = () => {
  const navigate = useNavigate();
  const { id: slug } = useParams();
  const queryClient = useQueryClient();
  const session = useSession();
  const articleQuery = useQuery({
    queryKey: articleKeys.detail(slug),
    queryFn: ({ signal }) => {
      if (!slug) {
        throw new Error('Article slug not loaded');
      }
      return agent.Articles.get(slug, signal);
    },
    enabled: Boolean(slug)
  });
  const commentsQuery = useQuery({
    queryKey: commentKeys.list(slug),
    queryFn: ({ signal }) => {
      if (!slug) {
        throw new Error('Article slug not loaded');
      }
      return agent.Comments.forArticle(slug, signal);
    },
    enabled: Boolean(slug)
  });
  const addComment = useMutation({
    mutationFn: (body: string) => {
      if (!slug) {
        throw new Error('Article slug not loaded');
      }
      return agent.Comments.create(slug, { body });
    },
    onSuccess: payload => queryClient.setQueryData(
      commentKeys.list(slug),
      (previous: CommentsPayload | undefined): CommentsPayload => ({
        comments: (previous?.comments || []).concat(payload.comment)
      })
    )
  });
  const deleteComment = useMutation({
    mutationFn: (commentId: number) => {
      if (!slug) {
        throw new Error('Article slug not loaded');
      }
      return agent.Comments.delete(slug, commentId).then(() => commentId);
    },
    onSuccess: commentId => queryClient.setQueryData(
      commentKeys.list(slug),
      (previous: CommentsPayload | undefined): CommentsPayload => ({
        comments: (previous?.comments || [])
          .filter(comment => comment.id !== commentId)
      })
    )
  });
  const deleteArticle = useMutation({
    mutationFn: () => {
      if (!slug) {
        throw new Error('Article slug not loaded');
      }
      return agent.Articles.del(slug);
    },
    onSuccess: () => {
      void queryClient.removeQueries({ queryKey: articleKeys.detail(slug) });
      void queryClient.invalidateQueries({ queryKey: articleKeys.all });
      void navigate('/', { replace: true });
    }
  });

  const article = articleQuery.data?.article;
  if (isMissing(articleQuery.error)) return <NotFound resource="Article" />;

  return (
    <>
      <PageTitle title={article?.title ?? 'Article - Conduit'} />
      <QueryStatus query={articleQuery} resource="article" />
      <ArticleView
      article={article}
      commentErrors={apiErrors(addComment.error)}
      commentsQuery={commentsQuery}
      currentUser={session.currentUser}
      onAddComment={(body: string) => addComment.mutate(body)}
      onDeleteArticle={() => deleteArticle.mutate()}
      onDeleteComment={(commentId: number) => deleteComment.mutate(commentId)} />
    </>
  );
};

export default ArticleRoute;