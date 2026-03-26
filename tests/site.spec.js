const { test, expect } = require('@playwright/test');

const ROUTES = [
  { hash: '#about', view: 'about' },
  { hash: '#projects', view: 'projects' },
  { hash: '#contact', view: 'contact' },
  { hash: '#project/elementa', view: 'project' },
  { hash: '#project/horizon-lounge', view: 'project' }
];

async function expectActiveView(page, viewId) {
  const active = page.locator('.view.active');
  await expect(active).toHaveCount(1);
  await expect(active).toHaveAttribute('id', `view-${viewId}`);
}

test('defaults to home view', async ({ page }) => {
  await page.goto('/');

  await expectActiveView(page, 'home');
  await expect(page.locator('#siteNav')).not.toHaveClass(/visible/);
  await expect(page.locator('#topNav')).not.toHaveClass(/visible/);
});

test.describe('hash routes', () => {
  for (const route of ROUTES) {
    test(`loads ${route.hash} on direct visit`, async ({ page }) => {
      await page.goto(`/${route.hash}`);
      await expectActiveView(page, route.view);
    });
  }

  test('falls back safely on invalid project slug', async ({ page }) => {
    await page.goto('/#project/not-a-real-project');
    await expectActiveView(page, 'projects');
  });
});

test('top nav and back button behavior', async ({ page }) => {
  await page.goto('/');

  await page.getByRole('button', { name: 'Projects' }).first().click();
  await expectActiveView(page, 'projects');
  await expect(page.locator('#siteNav')).toHaveClass(/visible/);
  await expect(page.locator('#topNav')).toHaveClass(/visible/);

  await page.getByRole('button', { name: 'Elementa' }).click();
  await expectActiveView(page, 'project');
  await expect(page.locator('#navBack')).toHaveText('← Projects');

  await page.locator('#navBack').click();
  await expectActiveView(page, 'projects');
});

test('project cards render expected detail', async ({ page }) => {
  await page.goto('/#projects');

  await page.getByRole('button', { name: /Horizon Lounge/i }).click();

  await expectActiveView(page, 'project');
  await expect(page.locator('#projectCard .about-name')).toHaveText('Horizon Lounge');
  await expect(page.locator('#projectCard')).toContainText('52 unique miniature building facades');
  await expect(page.locator('#projectCard')).toContainText('Technical Director');
});

test('nda data is not exposed in DOM or script payload', async ({ page }) => {
  await page.goto('/#projects');

  await expect(page.locator('#view-projects')).toContainText('Request Access');
  await expect(page.locator('#pwOverlay')).toHaveCount(0);

  const html = await page.content();
  expect(html).not.toContain('Cerberus');
  expect(html).not.toContain('nbc-hollywood-bowl');
  expect(html).not.toContain('expressions-of-america');
  expect(html).not.toContain('wondrous-journeys');
});

test('flappy-colin page loads as a separate hidden page', async ({ page }) => {
  await page.goto('/flappy-colin.html');

  await expect(page).toHaveTitle('Flappy-Colin');
  await expect(page.getByRole('heading', { name: 'Flappy-Colin' })).toBeVisible();
  await expect(page.locator('#gameCanvas')).toBeVisible();
  await expect(page.getByRole('button', { name: 'Launch Run' })).toBeVisible();
});

test('flappy-colin fits a phone-sized viewport without page scrolling', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 664 });
  await page.goto('/flappy-colin.html');

  const layout = await page.evaluate(() => {
    const score = document.querySelector('.fc-scoreboard').getBoundingClientRect();
    const mute = document.querySelector('#muteButton').getBoundingClientRect();
    return {
      bodyScrollHeight: document.body.scrollHeight,
      bodyClientHeight: document.body.clientHeight,
      scoreRight: score.right,
      muteLeft: mute.left
    };
  });

  expect(layout.bodyScrollHeight).toBe(layout.bodyClientHeight);
  expect(layout.scoreRight).toBeLessThanOrEqual(layout.muteLeft - 8);
});
