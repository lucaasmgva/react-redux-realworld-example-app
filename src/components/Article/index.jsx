import ArticleMeta from './ArticleMeta';
import CommentContainer from './CommentContainer';
import React from 'react';
import agent from '../../agent';
import { marked } from 'marked';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useNavigate, useParams } from 'react-router';
import { articleKeys, commentKeys } from '../../queries';
import { apiErrors } from '../../errors';
import { withSession } from '../../session';

const ArticleBody = ({ body }) => {
  const [markup, setMarkup] = React.useState('');

  React.useEffect(() => {
    let isCurrent = true;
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
  }, [body]);

  return <div dangerouslySetInnerHTML={{ __html: markup }}></div>;
};

class ArticleView extends React.Component {
  render() {
    if (!this.props.article) {
      return null;
    }

    const canModify = this.props.currentUser &&
      this.props.currentUser.username === this.props.article.author.username;

    return (
      <div className="article-page">
        <div className="banner">
          <div className="container">
            <h1>{this.props.article.title}</h1>
            <ArticleMeta
              article={this.props.article}
              canModify={canModify}
              onDelete={this.props.onDeleteArticle} />
          </div>
        </div>

        <div className="container page">
          <div className="row article-content">
            <div className="col-xs-12">
              <ArticleBody body={this.props.article.body} />
              <ul className="tag-list">
                {this.props.article.tagList.map(tag => (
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
              comments={this.props.comments || []}
              currentUser={this.props.currentUser}
              errors={this.props.commentErrors}
              onDelete={this.props.onDeleteComment}
              onSubmit={this.props.onAddComment} />
          </div>
        </div>
      </div>
    );
  }
}

const Article = props => {
  const navigate = useNavigate();
  const { id: slug } = useParams();
  const queryClient = useQueryClient();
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

  return (
    <ArticleView
      article={articlePayload.article}
      commentErrors={apiErrors(addComment.error)}
      comments={commentsPayload.comments}
      currentUser={props.session.currentUser}
      onAddComment={body => addComment.mutate(body)}
      onDeleteArticle={() => deleteArticle.mutate()}
      onDeleteComment={commentId => deleteComment.mutate(commentId)} />
  );
};

export default withSession(Article);