import { test, expect } from '@playwright/test';

test('six concurrent browser sessions load the student app within the smoke budget', async ({ browser }) => {
  const contexts = await Promise.all(
    Array.from({ length: 6 }, () => browser.newContext({ viewport: { width: 1280, height: 800 } })),
  );

  try {
    const startedAt = Date.now();
    const statuses = await Promise.all(contexts.map(async (context) => {
      const page = await context.newPage();
      const response = await page.goto('http://127.0.0.1:3000/');
      await expect(page.locator('#root')).not.toBeEmpty();
      return response?.status() ?? 0;
    }));

    expect(statuses.every((status) => status === 200)).toBe(true);
    expect(Date.now() - startedAt).toBeLessThan(15000);
  } finally {
    await Promise.all(contexts.map((context) => context.close()));
  }
});
