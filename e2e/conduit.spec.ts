import { expect, test, type Page } from '@playwright/test';

const password = 'password123';

interface TestUser {
  username: string;
  email: string;
  password: string;
}

function uniqueUser(label: string, workerIndex: number): TestUser {
  const timestamp = Date.now().toString(36).slice(-7);
  const random = Math.floor(Math.random() * 1_000).toString().padStart(3, '0');
  const username = `e${label.slice(0, 3)}${timestamp}${workerIndex}${random}`.toLowerCase();

  return {
    username,
    email: `${username}@example.com`,
    password,
  };
}

async function registerThroughUi(page: Page, user: TestUser): Promise<void> {
  await page.goto('/register');
  await page.getByPlaceholder('Username').fill(user.username);
  await page.getByPlaceholder('Email').fill(user.email);
  await page.getByPlaceholder('Password').fill(user.password);
  await page.getByRole('button', { name: 'Sign up' }).click();
  await expect(page.locator('nav').getByText(user.username, { exact: true })).toBeVisible();
}

async function createArticleThroughUi(
  page: Page,
  title: string,
): Promise<void> {
  await page.getByRole('link', { name: 'New Post' }).click();
  await page.getByPlaceholder('Article Title').fill(title);
  await page.getByPlaceholder("What's this article about?").fill(`Description for ${title}`);
  await page.getByPlaceholder('Write your article (in markdown)').fill(`# ${title}\n\nArticle body.`);
  await page.getByPlaceholder('Enter tags').fill('migration');
  await page.getByPlaceholder('Enter tags').press('Enter');
  await page.getByRole('button', { name: 'Publish Article' }).click();
  await expect(page.locator('.article-page .banner h1')).toHaveText(title);
}

test('registers and signs back in', async ({ page }, testInfo) => {
  const user = uniqueUser('auth', testInfo.workerIndex);

  await registerThroughUi(page, user);
  await page.getByRole('link', { name: 'Settings' }).click();
  await page.getByRole('button', { name: 'Or click here to logout.' }).click();
  await expect(page.getByRole('link', { name: 'Sign in' })).toBeVisible();

  await page.getByRole('link', { name: 'Sign in' }).click();
  await page.getByPlaceholder('Email').fill(user.email);
  await page.getByPlaceholder('Password').fill(user.password);
  await page.getByRole('button', { name: 'Sign in' }).click();
  await expect(page.locator('nav').getByText(user.username, { exact: true })).toBeVisible();
});

test('creates an article', async ({ page }, testInfo) => {
  const user = uniqueUser('article', testInfo.workerIndex);
  const title = `Migration article ${Date.now()}`;

  await registerThroughUi(page, user);
  await createArticleThroughUi(page, title);
  await expect(page.getByText('Article body.')).toBeVisible();
  await expect(page.getByText('migration', { exact: true })).toBeVisible();
});

test('favorites an article', async ({ page }, testInfo) => {
  const user = uniqueUser('favorite', testInfo.workerIndex);
  const title = `Favorite article ${Date.now()}`;

  await registerThroughUi(page, user);
  await createArticleThroughUi(page, title);
  await page.goto(`/@${user.username}`);

  const preview = page.locator('.article-preview').filter({ hasText: title });
  await preview.locator('button').click();
  await expect(preview.locator('button')).toHaveClass(/btn-primary/);

  await page.getByRole('link', { name: 'Favorited Articles' }).click();
  await expect(page.getByRole('heading', { name: title })).toBeVisible();
});

test('comments on an article', async ({ page }, testInfo) => {
  const user = uniqueUser('comment', testInfo.workerIndex);
  const title = `Comment article ${Date.now()}`;
  const comment = `Comment ${Date.now()}`;

  await registerThroughUi(page, user);
  await createArticleThroughUi(page, title);
  await page.getByPlaceholder('Write a comment...').fill(comment);
  await page.getByRole('button', { name: 'Post Comment' }).click();

  const commentCard = page.locator('.card').filter({ hasText: comment });
  await expect(commentCard.getByText(comment, { exact: true })).toBeVisible();
  await expect(commentCard.getByText(user.username, { exact: true })).toBeVisible();
});

test('follows an author', async ({ page }, testInfo) => {
  const follower = uniqueUser('follower', testInfo.workerIndex);
  const author = 'sarahchen';

  await registerThroughUi(page, follower);
  await page.goto(`/@${author}`);
  await page.getByRole('button', { name: `Follow ${author}` }).click();
  await expect(page.getByRole('button', { name: `Unfollow ${author}` })).toBeVisible();
});

test('paginates an article list', async ({ page }, testInfo) => {
  test.setTimeout(120_000);
  const user = uniqueUser('pagination', testInfo.workerIndex);
  await registerThroughUi(page, user);

  for (let index = 0; index < 11; index += 1) {
    await createArticleThroughUi(page, `Pagination ${index + 1} ${Date.now()}`);
  }

  await page.getByRole('link', { name: 'Home' }).click();
  await page.getByText('Global Feed', { exact: true }).click();
  const firstPageTitles = await page.locator('.article-preview h1').allTextContents();
  await page.locator('.pagination').getByText('2', { exact: true }).click();
  await expect(page.locator('.page-item.active')).toHaveText('2');
  await expect.poll(async () => page.locator('.article-preview h1').allTextContents())
    .not.toEqual(firstPageTitles);
});