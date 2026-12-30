import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, render, screen } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { MemoryRouter, Route, Routes } from 'react-router';
import ArticleRoute from './index';
import { useSession } from '../../hooks/session';

vi.mock('../../hooks/session', () => ({ useSession: vi.fn() }));

const author = { username: 'author', bio: null, image: null, following: false };
const article = {
  slug: 'test-article',
  title: 'Test Article',
  description: 'Description',
  body: 'Article body',
  tagList: ['react'],
  createdAt: '2024-01-01T00:00:00.000Z',
  updatedAt: '2024-01-01T00:00:00.000Z',
  favorited: false,
  favoritesCount: 0,
  author,
};

const json = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status });

// The route sends two requests in parallel, so responses are chosen by URL.
const respond = (articleResponse: () => Promise<Response>) =>
  vi.stubGlobal('fetch', vi.fn((url: string) =>
    url.endsWith('/comments') ? Promise.resolve(json({ comments: [] })) : articleResponse()
  ));

const renderRoute = (username: string | null = null) => {
  const currentUser = username
    ? { username, email: 'user@example.com', token: 'token', bio: null, image: null }
    : null;
  vi.mocked(useSession).mockReturnValue({
    currentUser,
    token: currentUser?.token ?? null,
  } as ReturnType<typeof useSession>);

  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  render(
    <QueryClientProvider client={client}>
      <MemoryRouter initialEntries={['/article/test-article']}>
        <Routes>
          <Route path="/article/:id" element={<ArticleRoute />} />
        </Routes>
      </MemoryRouter>
    </QueryClientProvider>
  );
  return client;
};

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

describe('Article route', () => {
  it('renders no article while the request is pending', () => {
    respond(() => new Promise<Response>(() => {}));
    renderRoute();
    expect(screen.queryByRole('heading', { level: 1 })).not.toBeInTheDocument();
  });

  it('shows the title, body and tags', async () => {
    respond(() => Promise.resolve(json({ article })));
    renderRoute();
    expect(await screen.findByRole('heading', { name: 'Test Article' })).toBeInTheDocument();
    expect(await screen.findByText('Article body')).toBeInTheDocument();
    expect(screen.getByText('react')).toBeInTheDocument();
  });

  it('shows a missing article instead of a blank page on 404', async () => {
    respond(() => Promise.resolve(json({ errors: { article: ['not found'] } }, 404)));
    const client = renderRoute();
    await vi.waitFor(() =>
      expect(client.getQueryState(['article', 'test-article'])?.status).toBe('error'));
    expect(await screen.findByRole('heading', { name: 'Article not found' })).toBeInTheDocument();
  });

  it('lets the author edit and delete', async () => {
    respond(() => Promise.resolve(json({ article })));
    renderRoute('author');
    expect(await screen.findByRole('link', { name: /edit article/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /delete article/i })).toBeInTheDocument();
  });

  it('hides edit and delete from other users', async () => {
    respond(() => Promise.resolve(json({ article })));
    renderRoute('someone-else');
    await screen.findByRole('heading', { name: 'Test Article' });
    expect(screen.queryByRole('link', { name: /edit article/i })).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /delete article/i })).not.toBeInTheDocument();
  });
});
