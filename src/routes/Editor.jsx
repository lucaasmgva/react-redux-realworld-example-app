import ListErrors from '../components/ListErrors';
import React, { useEffect, useState } from 'react';
import agent from '../lib/agent';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useNavigate, useParams } from 'react-router';
import { articleKeys } from '../lib/queries';
import { apiErrors } from '../lib/errors';
import { PageTitle } from '../lib/title';

const EditorView = props => {
  const [title, setTitle] = useState(props.article ? props.article.title : '');
  const [description, setDescription] = useState(props.article ? props.article.description : '');
  const [body, setBody] = useState(props.article ? props.article.body : '');
  const [tagInput, setTagInput] = useState('');
  const [tagList, setTagList] = useState(props.article ? props.article.tagList : []);

  const updateField = key => ev => {
    const value = ev.target.value;
    if (key === 'title') setTitle(value);
    else if (key === 'description') setDescription(value);
    else if (key === 'body') setBody(value);
    else if (key === 'tagInput') setTagInput(value);
  };

  const changeTitle = updateField('title');
  const changeDescription = updateField('description');
  const changeBody = updateField('body');
  const changeTagInput = updateField('tagInput');

  const watchForEnter = ev => {
    if (ev.keyCode === 13) {
      ev.preventDefault();
      if (tagInput) {
        setTagInput('');
        setTagList(prev => prev.concat(tagInput));
      }
    }
  };

  const submitForm = ev => {
    ev.preventDefault();
    props.onSubmit({
      body,
      description,
      slug: props.article ? props.article.slug : '',
      tagList,
      title
    });
  };

  useEffect(() => {
    if (props.article) {
      setTitle(props.article.title);
      setDescription(props.article.description);
      setBody(props.article.body);
      setTagList(props.article.tagList);
      setTagInput('');
    }
  }, [props.article]);

  const removeTag = tag => {
    setTagList(prev => prev.filter(item => item !== tag));
  };

  return (
    <div className="editor-page">
      <div className="container page">
        <div className="row">
          <div className="col-md-10 offset-md-1 col-xs-12">
            <ListErrors errors={props.errors} />
            <form>
              <fieldset>
                <fieldset className="form-group">
                  <input
                    className="form-control form-control-lg"
                    type="text"
                    placeholder="Article Title"
                    value={title}
                    onChange={changeTitle} />
                </fieldset>
                <fieldset className="form-group">
                  <input
                    className="form-control"
                    type="text"
                    placeholder="What's this article about?"
                    value={description}
                    onChange={changeDescription} />
                </fieldset>
                <fieldset className="form-group">
                  <textarea
                    className="form-control"
                    rows="8"
                    placeholder="Write your article (in markdown)"
                    value={body}
                    onChange={changeBody}>
                  </textarea>
                </fieldset>
                <fieldset className="form-group">
                  <input
                    className="form-control"
                    type="text"
                    placeholder="Enter tags"
                    value={tagInput}
                    onChange={changeTagInput}
                    onKeyUp={watchForEnter} />
                  <div className="tag-list">
                    {tagList.map(tag => (
                      <span className="tag-default tag-pill" key={tag}>
                        <i
                          className="ion-close-round"
                          onClick={() => removeTag(tag)}>
                        </i>
                        {tag}
                      </span>
                    ))}
                  </div>
                </fieldset>
                <button
                  className="btn btn-lg pull-xs-right btn-primary"
                  type="button"
                  disabled={props.inProgress}
                  onClick={submitForm}>
                  Publish Article
                </button>
              </fieldset>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
};

const Editor = () => {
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

  const article = articleQuery.data?.article;

  return (
    <>
      <PageTitle title={article ? article.title : 'New Article - Conduit'} />
      <EditorView
      article={articleQuery.data && articleQuery.data.article}
      errors={apiErrors(saveArticle.error)}
      inProgress={saveArticle.isPending}
      key={slug || 'new'}
      onSubmit={article => saveArticle.mutate(article)} />
    </>
  );
};

export default Editor;