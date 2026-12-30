import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router';
import { afterEach, expect, it, vi } from 'vitest';
import { useSession } from '../hooks/session';
import Home from './Home';
import Profile from './Profile';
import Article from './Article';
import Editor from './Editor';

vi.mock('../hooks/session', () => ({ useSession: vi.fn() }));

const profile = { username: 'writer', bio: null, image: null, following: false };
const article = (id: number) => ({
  author: profile, slug: `post-${id}`, title: `Post ${id}`, description: 'Description',
  body: 'Body', tagList: [], favorited: false, favoritesCount: 0,
  createdAt: '2025-01-01', updatedAt: '2025-01-01'
});
const json = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status });
const failure = () => json({}, 503);
const list = (id: number) => json({ articles: [article(id)], articlesCount: 1 });

function mount(path: string, respond: (url: string, signal: AbortSignal) => Response | Promise<Response>, signedIn = false) {
  vi.mocked(useSession).mockReturnValue({ currentUser: null, token: signedIn ? 'fixture' : null,
    generation: 0 } as ReturnType<typeof useSession>);
  vi.stubGlobal('fetch', async (url: string, options: { signal: AbortSignal }) =>
    respond(url.replace(/^.*\/api\//, '/'), options.signal));
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  render(<QueryClientProvider client={client}>
    <MemoryRouter initialEntries={[path]}>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/:profileHandle" element={<Profile />} />
        <Route path="/:profileHandle/favorites" element={<Profile favorites />} />
        <Route path="/article/:id" element={<Article />} />
        <Route path="/editor/:slug" element={<Editor />} />
      </Routes>
    </MemoryRouter>
  </QueryClientProvider>);
  return client;
}

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

it.each([
  ['global', '/', '/articles?', 10, 11],
  ['personal', '/', '/articles/feed?', 10, 11],
  ['tag', '/', '/articles?tag=react&', 10, 11],
  ['author', '/@writer', '/articles?author=writer&', 5, 6],
  ['favorites', '/@writer/favorites', '/articles?favorited=writer&', 5, 6],
  ['author', '/@writer', '/articles?author=writer&', 5, 11],
  ['favorites', '/@writer/favorites', '/articles?favorited=writer&', 5, 11],
  ['global', '/', '/articles?', 10, 0],
  ['global', '/', '/articles?', 10, 10],
  ['author', '/@writer', '/articles?author=writer&', 5, 5],
  ['author', '/@writer', '/articles?author=writer&', 5, 10],
  ['global', '/', '/articles?', 10, 20]
] as const)('%s paginates %s via %s with limit %i and total %i', async (scope, path, prefix, size, total) => {
  const requests: string[] = [];
  const posts = Array.from({ length: total }, (_, i) => article(i + 1));
  mount(path, url => {
    if (url === '/tags') return json({ tags: ['react'] });
    if (url.startsWith('/profiles')) return json({ profile });
    if (scope === 'tag' && !url.includes('tag=')) return list(100);
    requests.push(url);
    const params = new URL(url, 'http://localhost').searchParams;
    const start = Number(params.get('offset'));
    return json({ articles: posts.slice(start, start + Number(params.get('limit'))), articlesCount: total });
  }, scope === 'personal');
  if (scope === 'tag') fireEvent.click(await screen.findByText('react'));
  const pages = Math.ceil(total / size);
  for (let i = 0; i < Math.max(pages, 1); i++) {
    if (i) fireEvent.click(screen.getByText(String(i + 1)));
    await vi.waitFor(() => expect(requests[i]).toBe(`${prefix}limit=${size}&offset=${i * size}`));
    await screen.findByText(total ? `Post ${i * size + 1}` : /no articles are here/i);
    expect(screen.queryAllByText(/^Post \d+$/).map(el => el.textContent))
      .toEqual(posts.slice(i * size, (i + 1) * size).map(post => post.title));
    expect(document.querySelectorAll('.page-item')).toHaveLength(pages > 1 ? pages : 0);
    if (pages > 1) expect(document.querySelector('.page-item.active')).toHaveTextContent(String(i + 1));
  }
});

it('ends both loading states after 503 and retries independently', async () => {
  let tags = 0;
  let articles = 0;
  mount('/', url => url === '/tags' ? (++tags === 1 ? failure() : json({ tags: ['react'] }))
    : (++articles === 1 ? failure() : list(1)));
  await screen.findByText('Error loading articles.');
  await screen.findByText('Error loading tags.');
  expect(screen.queryByText(/Loading/)).toBeNull();
  fireEvent.click(screen.getAllByText('Try again')[0]!);
  await screen.findByText('Post 1');
  expect(tags).toBe(1);
  fireEvent.click(screen.getByText('Try again'));
  await screen.findByText('react');
  expect(articles).toBe(2);
});

it('labels cached content after a failed refresh and replaces it on retry', async () => {
  let calls = 0;
  const client = mount('/', url => {
    if (url === '/tags') return json({ tags: [] });
    calls++;
    return calls === 2 ? failure() : list(calls);
  });
  await screen.findByText('Post 1');
  await screen.findByText('No tags available.');
  await act(async () => { await client.invalidateQueries({ queryKey: ['articles'] }); });
  await screen.findByText('Showing previously loaded data.');
  expect(screen.getByText('Post 1')).toBeInTheDocument();
  fireEvent.click(screen.getByText('Try again'));
  await screen.findByText('Post 3');
  expect(screen.queryByText('Post 1')).toBeNull();
  expect(screen.queryByRole('alert')).toBeNull();
});

it('keeps articles usable when tags alone fail', async () => {
  mount('/', url => url === '/tags' ? failure() : list(1));
  await screen.findByText('Error loading tags.');
  expect((await screen.findByText('Post 1')).closest('a')).toHaveAttribute('href', '/article/post-1');
});

it('preserves the profile on a list network failure', async () => {
  mount('/@writer', url => {
    if (url.startsWith('/profiles')) return json({ profile });
    throw new TypeError('Network failure');
  });
  await screen.findByText('Error loading articles.');
  expect(screen.getByText('Favorited Articles')).toBeInTheDocument();
});

it('keeps the article when comments fail', async () => {
  mount('/article/post-1', url => url.endsWith('/comments') ? failure() : json({ article: article(1) }));
  await screen.findByText('Error loading comments.');
  await screen.findByText('Post 1');
});

it.each([['/@writer', 'Profile'], ['/article/missing', 'Article'], ['/editor/missing', 'Article']])(
  'shows a missing resource at %s', async (path, resource) => {
    mount(path, () => json({}, 404));
    await screen.findByRole('heading', { name: `${resource} not found` });
    expect(document.title).toBe(`${resource} not found - Conduit`);
    expect(screen.getByText('Back to home')).toHaveAttribute('href', '/');
  });

it('recovers an editor load without reloading the page', async () => {
  let calls = 0;
  mount('/editor/post-1', () => ++calls === 1 ? failure() : json({ article: article(1) }));
  await screen.findByText('Error loading article.');
  expect(document.title).not.toContain('Loading');
  fireEvent.click(screen.getByText('Try again'));
  await screen.findByDisplayValue('Post 1');
});

it('cancels obsolete filters and ignores their late responses', async () => {
  let finish!: (value: Response) => void;
  let pending!: AbortSignal;
  mount('/', (url, signal) => {
    if (url === '/tags') return json({ tags: ['slow', 'fast'] });
    if (url.includes('tag=slow')) {
      pending = signal;
      return new Promise<Response>(resolve => { finish = resolve; });
    }
    return list(url.includes('tag=fast') ? 2 : 1);
  });
  await screen.findByText('Post 1');
  fireEvent.click(await screen.findByText('slow'));
  expect(screen.queryByText('Post 1')).toBeNull();
  fireEvent.click(screen.getByText('fast'));
  await screen.findByText('Post 2');
  expect(pending.aborted).toBe(true);
  await act(async () => { finish(list(3)); });
  expect(screen.getByText('Post 2')).toBeInTheDocument();
  expect(screen.queryByRole('alert')).toBeNull();
});