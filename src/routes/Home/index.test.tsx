import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { MemoryRouter } from 'react-router';
import Home from './index';
import { useSession } from '../../hooks/session';

vi.mock('../../hooks/session', () => ({ useSession: vi.fn() }));

const makeArticle = (title: string) => ({
  slug: title.toLowerCase().replaceAll(' ', '-'),
  title,
  description: 'Description',
  tagList: [],
  createdAt: '2024-01-01T00:00:00.000Z',
  updatedAt: '2024-01-01T00:00:00.000Z',
  favorited: false,
  favoritesCount: 0,
  author: { username: 'author', bio: null, image: null, following: false },
});

const json = (body: unknown) => new Response(JSON.stringify(body));
const list = (title: string, count = 1) =>
  json({ articles: [makeArticle(title)], articlesCount: count });

// Tags and articles load in parallel, so responses are chosen by URL.
const respond = (articles: (url: string) => Response) =>
  vi.stubGlobal('fetch', vi.fn((url: string) =>
    Promise.resolve(url.endsWith('/tags') ? json({ tags: ['react'] }) : articles(url))
  ));

const renderHome = (token: string | null = null) => {
  vi.mocked(useSession).mockReturnValue({
    currentUser: null,
    token,
  } as ReturnType<typeof useSession>);

  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  render(
    <QueryClientProvider client={client}>
      <MemoryRouter>
        <Home />
      </MemoryRouter>
    </QueryClientProvider>
  );
};

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

describe('Home route', () => {
  it('shows the global feed to visitors', async () => {
    respond(() => list('Global article'));
    renderHome();
    expect(await screen.findByText('Global article')).toBeInTheDocument();
    expect(screen.queryByText('Your Feed')).not.toBeInTheDocument();
  });

  it('shows the personal feed to signed-in users', async () => {
    respond(url => list(url.includes('/articles/feed') ? 'Feed article' : 'Global article'));
    renderHome('token');
    expect(await screen.findByText('Feed article')).toBeInTheDocument();
  });

  it('shows the empty state', async () => {
    respond(() => json({ articles: [], articlesCount: 0 }));
    renderHome();
    expect(await screen.findByText(/no articles are here/i)).toBeInTheDocument();
  });

  it('filters by tag', async () => {
    respond(url => list(url.includes('tag=react') ? 'Tagged article' : 'Global article'));
    renderHome();
    fireEvent.click(await screen.findByText('react'));
    expect(await screen.findByText('Tagged article')).toBeInTheDocument();
  });

  it('loads the second page', async () => {
    respond(url => list(url.includes('offset=10') ? 'Second page' : 'First page', 11));
    renderHome();
    fireEvent.click(await screen.findByText('2'));
    expect(await screen.findByText('Second page')).toBeInTheDocument();
  });
});
