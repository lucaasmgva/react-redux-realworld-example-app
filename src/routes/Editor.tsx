import ListErrors from '../components/ListErrors';
import { useActionState, useCallback, useEffect, useState } from 'react';
import type { ChangeEvent, KeyboardEvent } from 'react';
import agent from '../lib/agent';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useNavigate, useParams } from 'react-router';
import { articleKeys } from '../lib/queries';
import { apiErrors } from '../lib/errors';
import { PageTitle } from '../lib/title';
import type { Article, ArticleInput } from '../lib/api-schemas';

interface EditorState {
  errors: ReturnType<typeof apiErrors>;
  article: Article | null;
}

interface EditorViewProps {
  article: Article;
  onPublish: (article: Article) => void;
}

type ArticleUpdate = Parameters<typeof agent.Articles.update>[0];
type EditableField = 'title' | 'description' | 'body' | 'tagInput';

const initialState: EditorState = { errors: null, article: null };

async function editorAction(
  _prevState: EditorState,
  formData: FormData
): Promise<EditorState> {
  const title = formData.get('title');
  const description = formData.get('description');
  const body = formData.get('body');
  const slug = formData.get('slug');
  const tagListStr = formData.get('tagList');
  if (
    typeof title !== 'string' ||
    typeof description !== 'string' ||
    typeof body !== 'string' ||
    typeof slug !== 'string' ||
    typeof tagListStr !== 'string'
  ) {
    return { errors: { error: ['Invalid form submission'] }, article: null };
  }
  const tagList = tagListStr ? tagListStr.split(',').filter(Boolean) : [];

  const article: ArticleInput = { title, description, body, tagList };

  try {
    const payload = slug
      ? await agent.Articles.update({ ...article, slug } satisfies ArticleUpdate)
      : await agent.Articles.create(article);
    return { errors: null, article: payload.article };
  } catch (error) {
    const errors = apiErrors(error);
    return { errors, article: null };
  }
}

const EditorView = ({ article, onPublish }: EditorViewProps) => {
  const [title, setTitle] = useState(article.title);
  const [description, setDescription] = useState(article.description);
  const [body, setBody] = useState(article.body);
  const [tagInput, setTagInput] = useState('');
  const [tagList, setTagList] = useState<string[]>(article.tagList);

  const updateField = (key: EditableField) => (event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const value = event.target.value;
    if (key === 'title') setTitle(value);
    else if (key === 'description') setDescription(value);
    else if (key === 'body') setBody(value);
    else if (key === 'tagInput') setTagInput(value);
  };

  const changeTitle = updateField('title');
  const changeDescription = updateField('description');
  const changeBody = updateField('body');
  const changeTagInput = updateField('tagInput');

  const watchForEnter = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'Enter') {
      event.preventDefault();
      if (tagInput) {
        setTagInput('');
        setTagList(prev => prev.concat(tagInput));
      }
    }
  };

  const removeTag = (tag: string) => {
    setTagList(prev => prev.filter(item => item !== tag));
  };

  const [state, formAction, isPending] = useActionState(editorAction, initialState);

  useEffect(() => {
    if (state.article) {
      onPublish(state.article);
    }
  }, [state.article, onPublish]);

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
                    rows={8}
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
                    value={article.slug} />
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
                        <button
                          className="tag-remove-button"
                          type="button"
                          aria-label={`Remove tag ${tag}`}
                          onClick={() => removeTag(tag)}>
                          <i className="ion-close-round" aria-hidden="true"></i>
                        </button>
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
    queryFn: ({ signal }) => agent.Articles.get(slug!, signal),
    enabled: Boolean(slug)
  });
  const onPublish = useCallback((publishedArticle: Article) => {
    void queryClient.setQueryData(articleKeys.detail(publishedArticle.slug), { article: publishedArticle });
    void queryClient.invalidateQueries({ queryKey: articleKeys.all });
    void navigate(`/article/${publishedArticle.slug}`, { replace: true });
  }, [navigate, queryClient]);

  const article = articleQuery.data?.article;
  const isLoading = articleQuery.isPending;

  const isNewArticle = !slug;

  return (
    <>
      <PageTitle title={isNewArticle ? 'New Article - Conduit' : (article ? article.title : 'Loading...')} />

      {isNewArticle ? (
        <EditorView
          article={{
            title: '',
            description: '',
            body: '',
            tagList: [],
            slug: '',
            author: { username: '', bio: '', image: '', following: false },
            createdAt: '',
            updatedAt: '',
            favorited: false,
            favoritesCount: 0
          }}
          onPublish={onPublish} />
      ) : isLoading ? (
        <div className="editor-page">
          <div className="container page">
            <div className="row">
              <div className="col-md-10 offset-md-1 col-xs-12">
                <p>Loading article...</p>
              </div>
            </div>
          </div>
        </div>
      ) : article ? (
        <EditorView
          key={slug}
          article={article}
          onPublish={onPublish} />
      ) : (
        <div className="editor-page">
          <div className="container page">
            <div className="row">
              <div className="col-md-10 offset-md-1 col-xs-12">
                <p>Error loading article.</p>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default Editor;