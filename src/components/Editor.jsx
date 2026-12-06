import ListErrors from './ListErrors';
import React from 'react';
import agent from '../agent';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useNavigate, useParams } from 'react-router';
import { articleKeys } from '../queries';
import { apiErrors } from '../errors';

class EditorView extends React.Component {
  constructor(props) {
    super(props);
    this.state = this.stateFromArticle(props.article);

    const updateFieldEvent = key => ev => this.setState({ [key]: ev.target.value });
    this.changeTitle = updateFieldEvent('title');
    this.changeDescription = updateFieldEvent('description');
    this.changeBody = updateFieldEvent('body');
    this.changeTagInput = updateFieldEvent('tagInput');

    this.watchForEnter = ev => {
      if (ev.keyCode === 13) {
        ev.preventDefault();
        if (this.state.tagInput) {
          this.setState({
            tagInput: '',
            tagList: this.state.tagList.concat(this.state.tagInput)
          });
        }
      }
    };

    this.submitForm = ev => {
      ev.preventDefault();
      this.props.onSubmit({
        body: this.state.body,
        description: this.state.description,
        slug: this.state.articleSlug,
        tagList: this.state.tagList,
        title: this.state.title
      });
    };
  }

  stateFromArticle(article) {
    return {
      articleSlug: article ? article.slug : '',
      body: article ? article.body : '',
      description: article ? article.description : '',
      tagInput: '',
      tagList: article ? article.tagList : [],
      title: article ? article.title : ''
    };
  }

  UNSAFE_componentWillReceiveProps(nextProps) {
    if (nextProps.article !== this.props.article) {
      this.setState(this.stateFromArticle(nextProps.article));
    }
  }

  render() {
    return (
      <div className="editor-page">
        <div className="container page">
          <div className="row">
            <div className="col-md-10 offset-md-1 col-xs-12">
              <ListErrors errors={this.props.errors} />
              <form>
                <fieldset>
                  <fieldset className="form-group">
                    <input
                      className="form-control form-control-lg"
                      type="text"
                      placeholder="Article Title"
                      value={this.state.title}
                      onChange={this.changeTitle} />
                  </fieldset>
                  <fieldset className="form-group">
                    <input
                      className="form-control"
                      type="text"
                      placeholder="What's this article about?"
                      value={this.state.description}
                      onChange={this.changeDescription} />
                  </fieldset>
                  <fieldset className="form-group">
                    <textarea
                      className="form-control"
                      rows="8"
                      placeholder="Write your article (in markdown)"
                      value={this.state.body}
                      onChange={this.changeBody}>
                    </textarea>
                  </fieldset>
                  <fieldset className="form-group">
                    <input
                      className="form-control"
                      type="text"
                      placeholder="Enter tags"
                      value={this.state.tagInput}
                      onChange={this.changeTagInput}
                      onKeyUp={this.watchForEnter} />
                    <div className="tag-list">
                      {this.state.tagList.map(tag => (
                        <span className="tag-default tag-pill" key={tag}>
                          <i
                            className="ion-close-round"
                            onClick={() => this.setState({
                              tagList: this.state.tagList.filter(item => item !== tag)
                            })}>
                          </i>
                          {tag}
                        </span>
                      ))}
                    </div>
                  </fieldset>
                  <button
                    className="btn btn-lg pull-xs-right btn-primary"
                    type="button"
                    disabled={this.props.inProgress}
                    onClick={this.submitForm}>
                    Publish Article
                  </button>
                </fieldset>
              </form>
            </div>
          </div>
        </div>
      </div>
    );
  }
}

const Editor = props => {
  const navigate = useNavigate();
  const { slug } = useParams();
  const queryClient = useQueryClient();
  const articleQuery = useQuery({
    queryKey: articleKeys.detail(slug),
    queryFn: () => agent.Articles.get(slug),
    enabled: Boolean(slug)
  });
  const saveArticle = useMutation({
    mutationFn: article => slug ? agent.Articles.update(article) : agent.Articles.create(article),
    onSuccess: payload => {
      queryClient.setQueryData(articleKeys.detail(payload.article.slug), payload);
      queryClient.invalidateQueries({ queryKey: articleKeys.all });
      navigate(`/article/${payload.article.slug}`, { replace: true });
    }
  });

  if (slug && !articleQuery.data) {
    return null;
  }

  return (
    <EditorView
      article={articleQuery.data && articleQuery.data.article}
      errors={apiErrors(saveArticle.error)}
      inProgress={saveArticle.isPending}
      key={slug || 'new'}
      onSubmit={article => saveArticle.mutate(article)} />
  );
};

export default Editor;