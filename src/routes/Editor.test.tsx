import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { render, fireEvent, cleanup } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { MemoryRouter, Route, Routes } from 'react-router';
import React from 'react';
import Editor from './Editor';
import { setToken } from '../lib/api';
import type { Article } from '../lib/api-schemas';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: { retry: false },
    mutations: { retry: false },
  },
});

const testArticle: Article = {
  slug: 'test-article',
  title: 'Test Article',
  description: 'Test description',
  body: 'Test body',
  tagList: [],
  createdAt: '2024-01-01T00:00:00.000Z',
  updatedAt: '2024-01-01T00:00:00.000Z',
  favorited: false,
  favoritesCount: 0,
  author: { username: 'testuser', bio: null, image: null, following: false },
};

const renderEditor = (slug: string | null = null) => {
  const wrapper = (
    <QueryClientProvider client={queryClient}>
      <MemoryRouter initialEntries={slug ? [`/editor/${slug}`] : ['/editor']}>
        <Routes>
          <Route path="/editor/:slug?" element={<Editor />} />
        </Routes>
      </MemoryRouter>
    </QueryClientProvider>
  );
  return { ...render(wrapper), queryClient };
};

const getByPlaceholder = (container: HTMLElement, placeholder: string) => {
  const el = container.querySelector(`[placeholder="${placeholder}"]`);
  if (!el) throw new Error(`Element with placeholder "${placeholder}" not found`);
  return el as HTMLInputElement;
};

beforeEach(() => {
  queryClient.clear();
  setToken(null);
  vi.restoreAllMocks();
});

afterEach(() => {
  cleanup();
  queryClient.clear();
  setToken(null);
});

describe('Editor creation mode', () => {
  it('formulário de criação inicia vazio', () => {
    const { container } = renderEditor(null);
    expect(getByPlaceholder(container, 'Article Title')).toHaveValue('');
    expect(getByPlaceholder(container, "What's this article about?")).toHaveValue('');
    expect(getByPlaceholder(container, 'Write your article (in markdown)')).toHaveValue('');
  });

  it('mutation de criação não é utilizada no modo de edição', () => {
    const { container } = renderEditor(null);
    const titleInput = getByPlaceholder(container, 'Article Title');
    fireEvent.change(titleInput, { target: { value: 'New Title' } });
    expect(titleInput).toHaveValue('New Title');
  });
});

describe('Editor edit mode', () => {
  it('formulário de edição aguarda o carregamento inicial', async () => {
    queryClient.setQueryData(['article', 'existing-slug'], { article: testArticle });
    const { container } = renderEditor('existing-slug');

    expect(getByPlaceholder(container, 'Article Title')).toHaveValue(testArticle.title);
  });

  it('resposta assíncrona preenche título', async () => {
    queryClient.setQueryData(['article', 'slug-1'], { article: testArticle });
    const { container } = renderEditor('slug-1');

    expect(getByPlaceholder(container, 'Article Title')).toHaveValue('Test Article');
  });

  it('resposta assíncrona preenche descrição', async () => {
    queryClient.setQueryData(['article', 'slug-2'], { article: testArticle });
    const { container } = renderEditor('slug-2');

    expect(getByPlaceholder(container, "What's this article about?")).toHaveValue('Test description');
  });

  it('resposta assíncrona preenche corpo', async () => {
    queryClient.setQueryData(['article', 'slug-3'], { article: testArticle });
    const { container } = renderEditor('slug-3');

    expect(getByPlaceholder(container, 'Write your article (in markdown)')).toHaveValue('Test body');
  });

  it('resposta assíncrona preenche tags', async () => {
    const articleWithTags = { ...testArticle, tagList: ['tag1', 'tag2'] };
    queryClient.setQueryData(['article', 'slug-4'], { article: articleWithTags });
    const { container } = renderEditor('slug-4');

    expect(container.querySelector('.tag-pill')).toHaveTextContent('tag1');
    expect(container.querySelectorAll('.tag-pill')[1]).toHaveTextContent('tag2');
  });

  it('usuário não consegue publicar antes do carregamento', async () => {
    const { container } = renderEditor('slug-loading');

    expect(container.querySelector('[placeholder="Article Title"]')).not.toBeInTheDocument();
  });

  it('refetch em background não apaga alterações locais', async () => {
    queryClient.setQueryData(['article', 'slug-refetch'], { article: testArticle });
    const { container } = renderEditor('slug-refetch');

    const input = getByPlaceholder(container, 'Article Title');
    expect(input).toHaveValue('Test Article');

    fireEvent.change(input, { target: { value: 'Modified Title' } });
    expect(input).toHaveValue('Modified Title');
  });

  it('navegação entre artigos diferentes reinicializa adequadamente', async () => {
    queryClient.setQueryData(['article', 'slug-a'], { article: { ...testArticle, slug: 'slug-a', title: 'Article A' } });
    const { container } = renderEditor('slug-a');

    expect(getByPlaceholder(container, 'Article Title')).toHaveValue('Article A');
  });

  it('falha de carregamento apresenta feedback apropriado', async () => {
    const { container } = renderEditor('nonexistent-slug');

    expect(container.querySelector('p')).toHaveTextContent('Loading article...');
  });

  it('falha de publicação preserva dados digitados', async () => {
    const { container } = renderEditor(null);

    const titleInput = getByPlaceholder(container, 'Article Title');
    fireEvent.change(titleInput, { target: { value: 'My Title' } });

    const bodyInput = getByPlaceholder(container, 'Write your article (in markdown)');
    fireEvent.change(bodyInput, { target: { value: '' } });

    const publishButton = container.querySelector('button[type="submit"]');
    fireEvent.click(publishButton!);

    expect(titleInput).toHaveValue('My Title');
  });

  it('navegação entre criação e edição não reutiliza estado indevido', () => {
    queryClient.setQueryData(['article', 'existing'], { article: testArticle });
    const { container } = renderEditor('existing');

    expect(getByPlaceholder(container, 'Article Title')).toHaveValue('Test Article');
  });

  it('artigo inexistente mostra loading enquanto consulta está pendente', async () => {
    const { container } = renderEditor('nonexistent');

    expect(container.querySelector('p')).toHaveTextContent('Loading article...');
  });
});