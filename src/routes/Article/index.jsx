import ArticleMeta from '../../components/Article/ArticleMeta';
import CommentContainer from '../../components/Article/CommentContainer';
import React from 'react';
import agent from '../../lib/agent';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useNavigate, useParams } from 'react-router';
import { articleKeys, commentKeys } from '../../lib/queries';
import { apiErrors } from '../../lib/errors';
import { PageTitle } from '../../lib/title';
import { useSession } from '../../hooks/session';

const ArticleBody = ({ body }) => {
  const [markup, setMarkup] = React.useState('');
  const [markedModule, setMarkedModule] = React.useState(null);

  React.useEffect(() => {
    let isCurrent = true;
    if (!markedModule) {
      import('marked').then(mod => {
        setMarkedModule(mod);
      });
      return;
    }
    const { marked } = markedModule;
    const html = marked.parse(body);

    setMarkup('');
    import('dompurify').then(({ default: DOMPurify }) => {
      if (isCurrent) {
        setMarkup(DOMPurify.sanitize(html));
      }
    });

    return () => {
      isCurrent = false;
    };
  }, [body, markedModule]);

  return <div dangerouslySetInnerHTML={{ __html: markup }}></div>;
};

const ArticleView = props => {
  const article = props.article;
  if (!article) {
    return null;
  }

  const canModify = props.currentUser &&
    props.currentUser.username === article.author.username;

  return (
    <div className="article-page">
      <div className="banner">
        <div className="container">
          <h1>{article.title}</h1>
          <ArticleMeta
            article={article}
            canModify={canModify}
            onDelete={props.onDeleteArticle} />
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
        <div className="row">
          <CommentContainer
            comments={props.comments || []}
            currentUser={props.currentUser}
            errors={props.commentErrors}
            onDelete={props.onDeleteComment}
            onSubmit={props.onAddComment} />
        </div>
      </div>
    </div>
  );
};

const Article = () => {
  const navigate = useNavigate();
  const { id: slug } = useParams();
  const queryClient = useQueryClient();
  const session = useSession();
  const articleQuery = useQuery({
    queryKey: articleKeys.detail(slug),
    queryFn: () => agent.Articles.get(slug)
  });
  const commentsQuery = useQuery({
    queryKey: commentKeys.list(slug),
    queryFn: () => agent.Comments.forArticle(slug)
  });
  const addComment = useMutation({
    mutationFn: body => agent.Comments.create(slug, { body }),
    onSuccess: payload => queryClient.setQueryData(
      commentKeys.list(slug),
      previous => ({
        comments: ((previous && previous.comments) || []).concat(payload.comment)
      })
    )
  });
  const deleteComment = useMutation({
    mutationFn: commentId => agent.Comments.delete(slug, commentId).then(() => commentId),
    onSuccess: commentId => queryClient.setQueryData(
      commentKeys.list(slug),
      previous => ({
        comments: ((previous && previous.comments) || [])
          .filter(comment => comment.id !== commentId)
      })
    )
  });
  const deleteArticle = useMutation({
    mutationFn: () => agent.Articles.del(slug),
    onSuccess: () => {
      queryClient.removeQueries({ queryKey: articleKeys.detail(slug) });
      queryClient.invalidateQueries({ queryKey: articleKeys.all });
      navigate('/', { replace: true });
    }
  });

  const articlePayload = articleQuery.data || {};
  const commentsPayload = commentsQuery.data || {};
  const article = articlePayload.article;

  return (
    <>
      {article && <PageTitle title={article.title} />}
      <ArticleView
      article={articlePayload.article}
      commentErrors={apiErrors(addComment.error)}
      comments={commentsPayload.comments}
      currentUser={session.currentUser}
      onAddComment={body => addComment.mutate(body)}
      onDeleteArticle={() => deleteArticle.mutate()}
      onDeleteComment={commentId => deleteComment.mutate(commentId)} />
    </>
  );
};

export default Article;