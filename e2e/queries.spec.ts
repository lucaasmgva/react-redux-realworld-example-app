import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

const profile = { username: 'writer', bio: null, image: null, following: false };
const posts = Array.from({ length: 11 }, (_, i) => ({
  author: profile, slug: `post-${i + 1}`, title: `Post ${i + 1}`, description: 'Description',
  body: 'Body', tagList: [], favorited: false, favoritesCount: 0,
  createdAt: '2025-01-01', updatedAt: '2025-01-01'
}));

test.beforeEach(async ({ page }) => {
  await page.route('**/api/**', async route => {
    const { pathname, searchParams } = new URL(route.request().url());
    switch (pathname) {
      case '/api/user':
        return route.fulfill({ json: { user: { ...profile, token: 'fixture', email: 'writer@example.test' } } });
      case '/api/tags':
        return route.fulfill({ json: { tags: ['react'] } });
      case '/api/profiles/writer':
        return route.fulfill({ json: { profile } });
      case '/api/articles':
      case '/api/articles/feed': {
        const offset = Number(searchParams.get('offset'));
        const end = offset + Number(searchParams.get('limit'));
        return route.fulfill({ json: { articles: posts.slice(offset, end), articlesCount: posts.length } });
      }
      default:
        return route.fulfill({ status: 404, json: {} });
    }
  });
});

test('supports keyboard pagination and directs visitors to sign in', async ({ page }) => {
  await page.goto('/');
  const pages = page.getByRole('navigation', { name: 'Article pages' });
  const first = pages.getByRole('button', { name: 'Page 1' });
  const next = pages.getByRole('button', { name: 'Page 2' });
  await expect(first).toHaveAttribute('aria-current', 'page');
  await first.focus();
  await page.keyboard.press('Tab');
  await expect(next).toBeFocused();
  await expect(next).toHaveCSS('outline-style', 'solid');
  await page.keyboard.press('Shift+Tab');
  await expect(first).toBeFocused();
  await next.press('Space');
  await expect(next).toHaveAttribute('aria-current', 'page');
  await expect(page.getByRole('region', { name: 'Articles, page 2' })).toBeFocused();
  await page.getByRole('link', { name: 'Sign in to favorite: Post 11' }).press('Enter');
  await expect(page).toHaveURL(/\/login$/);
});

test('a failed favorite stays unpressed and can be retried by keyboard', async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('jwt', 'fixture'));
  let attempts = 0;
  await page.route('**/api/articles/post-1/favorite', route => {
    if (++attempts === 1) return route.fulfill({ status: 503, json: {} });
    const favorited = route.request().method() === 'POST';
    return route.fulfill({ json: { article: { ...posts[0], favorited, favoritesCount: Number(favorited) } } });
  });
  await page.goto('/');
  const favorite = page.getByRole('button', { name: 'Favorite: Post 1', exact: true });
  await favorite.press('Space');
  await expect(page.getByRole('alert')).toContainText('Could not update favorite');
  await expect(favorite).toHaveAttribute('aria-pressed', 'false');
  await favorite.press('Enter');
  await expect(favorite).toHaveAttribute('aria-pressed', 'true');
  await expect(favorite).toHaveAccessibleDescription('1 favorite');
  await expect(page.getByRole('alert')).toHaveCount(0);
  await favorite.press('Space');
  await expect(favorite).toHaveAttribute('aria-pressed', 'false');
  expect(attempts).toBe(3);
});

test('checks accessibility before and after retrying tags by keyboard', async ({ page }) => {
  let attempts = 0;
  await page.route('**/api/tags', route => ++attempts === 1
    ? route.fulfill({ status: 503, json: {} })
    : route.fulfill({ json: { tags: ['react'] } }));
  await page.goto('/');
  await expect(page.getByRole('alert')).toHaveText('Error loading tags.');
  await expect(page.locator('.page-link')).toHaveCount(2);
  const audit = async () => {
    const results = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22a', 'wcag22aa']).analyze();
    expect(results.violations).toEqual([]);
  };
  await audit();
  await page.getByRole('button', { name: 'Try again: tags' }).press('Enter');
  await expect(page.getByRole('button', { name: 'react' })).toBeVisible();
  await page.keyboard.press('Tab');
  await expect(page.getByRole('button', { name: 'react' })).toBeFocused();
  await page.keyboard.press('Space');
  await expect(page.locator('.feed-toggle .active')).toHaveText('react');
  await expect(page.getByRole('alert')).toHaveCount(0);
  await expect(page.locator('.page-link')).toHaveCount(2);
  await audit();
});

test('navigates the personal feed, author and favorites with their own limits', async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('jwt', 'fixture'));
  await page.goto('/');
  const current = page.locator('.page-item.active');
  const titles = page.locator('.preview-link h1');
  const select = async (number: number, suffix: string) => {
    const request = page.waitForRequest(req => req.url().endsWith(suffix));
    await page.locator('.pagination').getByText(String(number), { exact: true }).click();
    await request;
    await expect(current).toHaveText(String(number));
  };
  await expect(page.locator('.feed-toggle .active')).toHaveText('Your Feed');
  await expect(titles).toHaveCount(10);
  await select(2, '/articles/feed?limit=10&offset=10');
  await expect(titles).toHaveText(['Post 11']);
  await page.locator('.article-preview .author').click();
  for (const filter of ['author', 'favorited']) {
    if (filter === 'favorited') await page.getByText('Favorited Articles').click();
    await expect(current).toHaveText('1');
    await expect(titles).toHaveCount(5);
    await select(2, `/articles?${filter}=writer&limit=5&offset=5`);
    await expect(titles.first()).toHaveText('Post 6');
    await select(3, `/articles?${filter}=writer&limit=5&offset=10`);
    await expect(titles).toHaveText(['Post 11']);
  }
});

for (const [path, message] of [
  ['/badroute', 'Page not found'], ['/badroute/favorites', 'Page not found'],
  ['/missing/nested/path', 'Page not found'], ['/@missing', 'Profile not found'],
  ['/article/missing', 'Article not found']
] as const) {
  test(`direct access, reload, home and back at ${path}`, async ({ page }) => {
    const heading = page.getByRole('heading', { name: message });
    const response = await page.goto(path);
    expect(response?.status()).toBe(200);
    await expect(heading).toBeVisible();
    await expect(page).toHaveTitle(`${message} - Conduit`);
    await page.reload();
    await expect(heading).toBeVisible();
    await page.getByRole('link', { name: 'Back to home' }).click();
    await expect(page.getByText('Global Feed')).toBeVisible();
    await page.goBack();
    await expect(heading).toBeVisible();
    await expect(page).toHaveTitle(`${message} - Conduit`);
  });
}