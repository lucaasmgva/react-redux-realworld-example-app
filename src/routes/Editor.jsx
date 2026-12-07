import ListErrors from '../components/ListErrors';
import React, { useActionState, useEffect, useState } from 'react';
import agent from '../lib/agent';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useNavigate, useParams } from 'react-router';
import { articleKeys } from '../lib/queries';
import { apiErrors } from '../lib/errors';
import { PageTitle } from '../lib/title';

async function editorAction(prevState, formData) {
  const title = formData.get('title') || '';
  const description = formData.get('description') || '';
  const body = formData.get('body') || '';
  const slug = formData.get('slug') || '';
  const tagListStr = formData.get('tagList') || '';
  const tagList = tagListStr ? tagListStr.split(',').filter(Boolean) : [];

  const article = { title, description, body, slug, tagList };

  try {
    const payload = slug
      ? await agent.Articles.update(article)
      : await agent.Articles.create(article);
    return { errors: null, article: payload.article };
  } catch (error) {
    const errors = apiErrors(error);
    return { errors, article: null };
  }
}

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

  const [state, formAction, isPending] = useActionState(editorAction, { errors: null, article: null });

  useEffect(() => {
    if (state.article) {
      props.onPublish(state.article);
    }
  }, [state.article, props.onPublish]);

  return (
    <div className="editor-page">
      <div className="container page">
        <div className="row">
          <div className="col-md-10 offset-md-1 col-xs-12">
            <ListErrors errors={state.errors} />
            <form action={formAction}>
              <fieldset>
                <fieldset className="form-group">
                  <input
                    name="title"
                    className={`form-control form-control-lg ${state.errors?.title ? 'is-invalid' : ''}`}
                    type="text"
                    placeholder="Article Title"
                    value={title}
                    onChange={changeTitle} />
                  {state.errors?.title && (
                    <div className="invalid-feedback">{state.errors.title.join(', ')}</div>
                  )}
                </fieldset>
                <fieldset className="form-group">
                  <input
                    name="description"
                    className={`form-control ${state.errors?.description ? 'is-invalid' : ''}`}
                    type="text"
                    placeholder="What's this article about?"
                    value={description}
                    onChange={changeDescription} />
                  {state.errors?.description && (
                    <div className="invalid-feedback">{state.errors.description.join(', ')}</div>
                  )}
                </fieldset>
                <fieldset className="form-group">
                  <textarea
                    name="body"
                    className={`form-control ${state.errors?.body ? 'is-invalid' : ''}`}
                    rows="8"
                    placeholder="Write your article (in markdown)"
                    value={body}
                    onChange={changeBody}>
                  </textarea>
                  {state.errors?.body && (
                    <div className="invalid-feedback">{state.errors.body.join(', ')}</div>
                  )}
                </fieldset>
                <fieldset className="form-group">
                  <input
                    name="slug"
                    type="hidden"
                    value={props.article ? props.article.slug : ''} />
                  <input
                    name="tagList"
                    type="hidden"
                    value={tagList.join(',')} />
                  <input
                    className="form-control"
                    type="text"
                    placeholder="Enter tags"
                    value={tagInput}
                    onChange={changeTagInput}
                    onKeyDown={watchForEnter} />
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
                  type="submit"
                  disabled={isPending}>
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
  const onPublish = (publishedArticle) => {
    queryClient.setQueryData(articleKeys.detail(publishedArticle.slug), { article: publishedArticle });
    queryClient.invalidateQueries({ queryKey: articleKeys.all });
    navigate(`/article/${publishedArticle.slug}`, { replace: true });
  };

  const article = articleQuery.data?.article;

  return (
    <>
      <PageTitle title={article ? article.title : 'New Article - Conduit'} />
      <EditorView
        article={articleQuery.data && articleQuery.data.article}
        key={slug || 'new'}
        onPublish={onPublish} />
    </>
  );
};

export default Editor;