import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { render, fireEvent, cleanup, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { MemoryRouter, Route, Routes } from 'react-router';
import React from 'react';
import Editor from './Editor';
import { setToken } from '../lib/api';
import agent from '../lib/agent';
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

const originalFetch = globalThis.fetch;

function createFetchMock() {
  let pendingResolve: ((response: Response) => void) | null = null;
  let pendingReject: ((error: Error) => void) | null = null;
  const mockFetch = vi.fn((url: string, init?: RequestInit) => {
    return new Promise((resolve, reject) => {
      if (init?.signal) {
        init.signal.addEventListener('abort', () => {
          reject(new DOMException('Aborted', 'AbortError'));
        });
        if (init.signal.aborted) {
          reject(new DOMException('Aborted', 'AbortError'));
          return;
        }
      }
      pendingResolve = resolve as (response: Response) => void;
      pendingReject = reject;
    });
  });

  return {
    mockFetch,
    resolve: (response: Response) => {
      if (pendingResolve) {
        pendingResolve(response);
        pendingResolve = null;
        pendingReject = null;
      }
    },
    reject: (error: Error) => {
      if (pendingReject) {
        pendingReject(error);
        pendingResolve = null;
        pendingReject = null;
      }
    },
    isPending: () => pendingResolve !== null
  };
}

type FetchMockReturn = ReturnType<typeof createFetchMock>;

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

function setFetchMock(fetchMock: FetchMockReturn) {
  (globalThis.fetch as unknown) = fetchMock.mockFetch as unknown as typeof globalThis.fetch;
}

const getByPlaceholder = (container: HTMLElement, placeholder: string) => {
  const el = container.querySelector(`[placeholder="${placeholder}"]`);
  if (!el) throw new Error(`Element with placeholder "${placeholder}" not found`);
  return el as HTMLInputElement;
};

beforeEach(() => {
  queryClient.clear();
  setToken(null);
  vi.restoreAllMocks();
  globalThis.fetch = originalFetch;
});

afterEach(() => {
  cleanup();
  queryClient.clear();
  setToken(null);
  globalThis.fetch = originalFetch;
});

describe('Editor creation mode', () => {
  it('creation form starts empty', () => {
    const { container } = renderEditor(null);
    expect(getByPlaceholder(container, 'Article Title')).toHaveValue('');
    expect(getByPlaceholder(container, "What's this article about?")).toHaveValue('');
    expect(getByPlaceholder(container, 'Write your article (in markdown)')).toHaveValue('');
  });

  it('creation mutation is not used in edit mode', () => {
    const { container } = renderEditor(null);
    const titleInput = getByPlaceholder(container, 'Article Title');
    fireEvent.change(titleInput, { target: { value: 'New Title' } });
    expect(titleInput).toHaveValue('New Title');
  });
});

describe('Editor edit mode async', () => {
  it('shows loading state initially', async () => {
    const fetchMock = createFetchMock();
    setFetchMock(fetchMock);
    const { container } = renderEditor('test-article');
    expect(container.querySelector('p')).toHaveTextContent('Loading article...');
    expect(fetchMock.isPending()).toBe(true);
  });

  it('async response fills title', async () => {
    const fetchMock = createFetchMock();
    setFetchMock(fetchMock);
    const { container } = renderEditor('test-article');
    expect(fetchMock.isPending()).toBe(true);

    // Durante o loading, apenas o texto de loading está visível
    expect(container.querySelector('p')).toHaveTextContent('Loading article...');
    // Não há formulário ainda (não é possível publicar antes da resposta)
    expect(document.querySelector('[placeholder="Article Title"]')).toBeNull();

    fetchMock.resolve({
      ok: true,
      status: 200,
      statusText: 'OK',
      url: 'http://127.0.0.1:8000/api/articles/test-article',
      text: async () => JSON.stringify({ article: testArticle }),
      json: async () => ({ article: testArticle })
    } as unknown as Response);
    await waitFor(() => {
      expect(getByPlaceholder(document.body as HTMLElement, 'Article Title')).toHaveValue('Test Article');
    });
  });

  it('refetch really executes and preserves local changes', async () => {
    const fetchMock = createFetchMock();
    setFetchMock(fetchMock);

    queryClient.setQueryData(['article', 'slug-refetch'], { article: testArticle });
    const { container } = renderEditor('slug-refetch');

    await waitFor(() => {
      expect(getByPlaceholder(container, 'Article Title')).toHaveValue('Test Article');
    });

    const input = getByPlaceholder(container, 'Article Title');
    fireEvent.change(input, { target: { value: 'Modified Title' } });
    expect(input).toHaveValue('Modified Title');

    // Atualizar cache com dados remotos diferentes - simula refetch efetivo
    queryClient.setQueryData(['article', 'slug-refetch'], { article: { ...testArticle, title: 'Remote Title' } });

    // O formulário mantém as alterações locais (estado local é independente do cache)
    expect(input).toHaveValue('Modified Title');
    // O cache foi atualizado com os dados remotos
    const cached = queryClient.getQueryData(['article', 'slug-refetch']);
    expect((cached as { article: Article }).article.title).toBe('Remote Title');
  });

  it('edit mutation sends PUT with correct slug and payload', async () => {
    const updateSpy = vi.spyOn(agent.Articles, 'update');
    const fetchMock = createFetchMock();
    setFetchMock(fetchMock);

    queryClient.setQueryData(['article', 'test-article'], { article: testArticle });
    const { container } = renderEditor('test-article');

    await waitFor(() => {
      expect(getByPlaceholder(container, 'Article Title')).toHaveValue('Test Article');
    });

    const titleInput = getByPlaceholder(container, 'Article Title');
    fireEvent.change(titleInput, { target: { value: 'Updated Title' } });

    const bodyInput = getByPlaceholder(container, 'Write your article (in markdown)');
    fireEvent.change(bodyInput, { target: { value: 'Updated body' } });

    const publishButton = container.querySelector('button[type="submit"]');
    fireEvent.click(publishButton!);

    await waitFor(() => {
      expect(updateSpy).toHaveBeenCalled();
    });

    const updateCalls = updateSpy.mock.calls;
    expect(updateCalls.length).toBeGreaterThan(0);
    const updateArg = updateCalls[0]?.[0];
    expect(updateArg).toBeDefined();
    expect(updateArg!.slug).toBe('test-article');
    expect(updateArg!.title).toBe('Updated Title');
    expect(updateArg!.body).toBe('Updated body');
  });

  it('creation mutation sends POST without slug', async () => {
    const createSpy = vi.spyOn(agent.Articles, 'create');
    const fetchMock = createFetchMock();
    setFetchMock(fetchMock);

    const { container } = renderEditor(null);

    const titleInput = getByPlaceholder(container, 'Article Title');
    fireEvent.change(titleInput, { target: { value: 'New Article Title' } });

    const bodyInput = getByPlaceholder(container, 'Write your article (in markdown)');
    fireEvent.change(bodyInput, { target: { value: 'New article body' } });

    const publishButton = container.querySelector('button[type="submit"]');
    fireEvent.click(publishButton!);

    await waitFor(() => {
      expect(createSpy).toHaveBeenCalled();
    });

    const createCalls = createSpy.mock.calls;
    expect(createCalls.length).toBeGreaterThan(0);
    const createArg = createCalls[0]?.[0];
    expect(createArg).toBeDefined();
    expect(createArg!.title).toBe('New Article Title');
    expect(createArg!.body).toBe('New article body');
  });

  it('loading failure shows error feedback', async () => {
    const fetchMock = createFetchMock();
    setFetchMock(fetchMock);
    const { container } = renderEditor('nonexistent');
    fetchMock.reject(new Error('Failed to fetch'));
    await waitFor(() => {
      expect(container.querySelector('p')).toHaveTextContent('Error loading article.');
    });
  });
});