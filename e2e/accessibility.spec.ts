import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import type { Result } from 'axe-core';

const password = 'password123';
const wcagTags = [
  'wcag2a',
  'wcag2aa',
  'wcag21a',
  'wcag21aa',
  'wcag22a',
  'wcag22aa',
];

interface TestUser {
  username: string;
  email: string;
  password: string;
}

function uniqueUser(workerIndex: number): TestUser {
  const timestamp = Date.now().toString(36).slice(-7);
  const random = Math.floor(Math.random() * 1_000).toString().padStart(3, '0');
  const username = `ea11y${timestamp}${workerIndex}${random}`.toLowerCase();

  return {
    username,
    email: `${username}@example.com`,
    password,
  };
}

function formatViolations(pageName: string, violations: Result[]): string {
  return violations.map((violation) => {
    const nodes = violation.nodes
      .map((node) => `    ${node.target.join(' > ')}\n      ${node.failureSummary ?? node.html}`)
      .join('\n');

    return `${pageName}: ${violation.id} — ${violation.help}\n${nodes}`;
  }).join('\n\n');
}

async function expectNoAccessibilityViolations(page: Page, pageName: string): Promise<void> {
  const results = await new AxeBuilder({ page })
    .withTags(wcagTags)
    .analyze();

  if (results.violations.length > 0) {
    throw new Error(formatViolations(pageName, results.violations));
  }
}

async function registerThroughUi(page: Page, user: TestUser): Promise<void> {
  await page.goto('/register');
  await page.getByPlaceholder('Username').fill(user.username);
  await page.getByPlaceholder('Email').fill(user.email);
  await page.getByPlaceholder('Password').fill(user.password);
  await page.getByRole('button', { name: 'Sign up' }).click();
  await expect(page.locator('nav').getByText(user.username, { exact: true })).toBeVisible();
}

async function createArticleThroughUi(page: Page, title: string): Promise<void> {
  await page.getByRole('link', { name: 'New Post' }).click();
  await page.getByPlaceholder('Article Title').fill(title);
  await page.getByPlaceholder("What's this article about?").fill(`Description for ${title}`);
  await page.getByPlaceholder('Write your article (in markdown)').fill(`# ${title}\n\nArticle body.`);
  await page.getByPlaceholder('Enter tags').fill('accessibility');
  await page.getByPlaceholder('Enter tags').press('Enter');
  await page.getByRole('button', { name: 'Publish Article' }).click();
  await expect(page.locator('.article-page .banner h1')).toHaveText(title);
}

test('public pages meet the automated WCAG A and AA baseline', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByText('Global Feed', { exact: true })).toBeVisible();
  await expectNoAccessibilityViolations(page, 'home');

  await page.goto('/login');
  await expect(page.getByRole('heading', { name: 'Sign In' })).toBeVisible();
  await expectNoAccessibilityViolations(page, 'login');

  await page.goto('/register');
  await expect(page.getByRole('heading', { name: 'Sign Up' })).toBeVisible();
  await expectNoAccessibilityViolations(page, 'register');

  await page.goto('/@sarahchen');
  await expect(page.getByRole('heading', { name: 'sarahchen' })).toBeVisible();
  await expectNoAccessibilityViolations(page, 'public profile');
});

test('authenticated pages meet the automated WCAG A and AA baseline', async ({ page }, testInfo) => {
  const user = uniqueUser(testInfo.workerIndex);
  const title = `Accessible article ${Date.now()}`;

  await registerThroughUi(page, user);

  await page.goto('/');
  await expect(page.getByText('Global Feed', { exact: true })).toBeVisible();
  await expectNoAccessibilityViolations(page, 'authenticated home');

  await page.goto('/editor');
  await expect(page.getByPlaceholder('Article Title')).toBeVisible();
  await expectNoAccessibilityViolations(page, 'editor');

  await page.goto('/settings');
  await expect(page.getByRole('heading', { name: 'Your Settings' })).toBeVisible();
  await expectNoAccessibilityViolations(page, 'settings');

  await page.goto(`/@${user.username}`);
  await expect(page.getByRole('heading', { name: user.username })).toBeVisible();
  await expectNoAccessibilityViolations(page, 'own profile');

  await createArticleThroughUi(page, title);
  await expect(page.getByText('Article body.')).toBeVisible();
  await expectNoAccessibilityViolations(page, 'article');
});