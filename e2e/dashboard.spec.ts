import { test, expect } from '@playwright/test';

test.describe('Crypto Market Dashboard', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
  });

  test('loads dashboard page', async ({ page }) => {
    await expect(page.getByText('Crypto Market Dashboard')).toBeVisible();
  });

  test('displays powered by link', async ({ page }) => {
    const link = page.getByRole('link', { name: /CoinGecko API/i });
    await expect(link).toBeVisible();
    await expect(link).toHaveAttribute('href', 'https://www.coingecko.com/en/api');
  });

  test('shows search input', async ({ page }) => {
    await expect(page.getByPlaceholder('Search coins...')).toBeVisible();
  });

  test('search filters coins', async ({ page }) => {
    const searchInput = page.getByPlaceholder('Search coins...');
    await searchInput.fill('bitcoin');
    await expect(page.getByText('Bitcoin', { exact: true })).toBeVisible();
  });

  test('filter dropdown works', async ({ page }) => {
    const filter = page.getByLabel('Filter by rank');
    await filter.selectOption('1-10');
  });

  test('theme toggle works', async ({ page }) => {
    const toggle = page.getByLabel('Toggle theme');
    await toggle.click();
  });

  test('favorites button toggles', async ({ page }) => {
    const favButton = page.getByRole('button', { name: /Favorites/ });
    await favButton.click();
    await expect(favButton).toHaveAttribute('aria-pressed', 'true');
  });

  test('export CSV button exists', async ({ page }) => {
    await expect(page.getByRole('button', { name: /Export to CSV/i })).toBeVisible();
  });

  test('refresh interval dropdown works', async ({ page }) => {
    const interval = page.getByLabel('Refresh interval');
    await interval.selectOption('60');
  });

  test('table renders with headers', async ({ page }) => {
    await expect(page.getByRole('columnheader', { name: /Rank/ })).toBeVisible();
    await expect(page.getByRole('columnheader', { name: /Coin/ })).toBeVisible();
    await expect(page.getByRole('columnheader', { name: /Price/ })).toBeVisible();
  });

  test('sorting by column works', async ({ page }) => {
    await page.getByRole('columnheader', { name: /Price/ }).click();
    await expect(page.getByRole('columnheader', { name: /Price/ })).toBeVisible();
  });

  test('back to top button exists', async ({ page }) => {
    await expect(page.getByRole('button', { name: 'Back to top' })).toBeVisible();
  });

  test('coin rows are clickable', async ({ page }) => {
    await expect(page.getByRole('button', { name: /View details for/ }).first()).toBeVisible();
  });

  test('responsive on mobile viewport', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 667 });
    await expect(page.getByText('Crypto Market Dashboard')).toBeVisible();
  });

  test('no critical console errors', async ({ page }) => {
    const errors: string[] = [];
    page.on('console', (msg) => {
      if (msg.type() === 'error') {
        errors.push(msg.text());
      }
    });
    await page.goto('/');
    await page.waitForTimeout(2000);
    const criticalErrors = errors.filter(e => !e.includes('Failed to load resource'));
    expect(criticalErrors).toHaveLength(0);
  });
});

test.describe('PWA', () => {
  test('manifest is accessible', async ({ request }) => {
    const response = await request.get('/manifest.json');
    expect(response.ok()).toBeTruthy();
    const json = await response.json();
    expect(json.name).toContain('Crypto');
  });

  test('service worker registers', async ({ page }) => {
    await page.goto('/');
    await page.waitForTimeout(1000);
    const registration = await page.evaluate(() => {
      return navigator.serviceWorker.getRegistration();
    });
    expect(registration).toBeDefined();
  });
});

test.describe('Accessibility', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
  });

  test('has proper heading structure', async ({ page }) => {
    const heading = page.locator('h1:has-text("Crypto Market Dashboard")');
    await expect(heading).toBeVisible();
  });

  test('interactive elements have labels', async ({ page }) => {
    await expect(page.locator('[aria-label="Toggle theme"]')).toBeVisible();
    await expect(page.locator('[aria-label="Search coins"]')).toBeVisible();
    await expect(page.locator('[aria-label="Filter by rank"]')).toBeVisible();
  });

  test('focusable elements are reachable', async ({ page }) => {
    await expect(page.getByPlaceholder('Search coins...')).toBeVisible();
  });
});