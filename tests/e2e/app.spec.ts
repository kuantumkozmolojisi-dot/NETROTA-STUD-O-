import { test, expect } from '@playwright/test';
import { readFile } from 'node:fs/promises';

const email = process.env.NETROTA_E2E_EMAIL;
const password = process.env.NETROTA_E2E_PASSWORD;

async function openNav(page: import('@playwright/test').Page, label: string) {
  const menuToggle = page.getByRole('button', { name: 'Menüyü aç' });
  if (await menuToggle.isVisible()) await menuToggle.click();
  await page.locator('nav[aria-label="Ana menü"]').getByRole('button', { name: label }).click();
}

test('main modules and account backup screen open without errors', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('#root')).not.toBeEmpty();

  await openNav(page, 'Test Merkezi');
  await expect(page.getByRole('heading', { name: 'Test Merkezi' })).toBeVisible();

  await openNav(page, 'Kullanıcı Paneli');
  await expect(page.getByRole('heading', { name: 'Kullanıcı Paneli' })).toBeVisible();
  await page.getByRole('button', { name: 'Yedek & Rapor' }).click();
  await expect(page.getByText('Supabase Bulut Yedekleme')).toBeVisible();
  await expect(page.getByLabel('E-posta adresi')).toBeVisible();
  await expect(page.getByLabel('Parola', { exact: true })).toBeVisible();
});

test('exam answers and question position survive a page reload', async ({ page }) => {
  await page.goto('/');
  await openNav(page, 'Test Merkezi');
  await page.getByRole('button', { name: 'Testi Başlat' }).click();
  await expect(page.getByText(/Soru 1\s*\//)).toBeVisible();

  await page.keyboard.press('A');
  await page.keyboard.press('ArrowRight');

  await expect.poll(async () => page.evaluate(() => {
    const raw = localStorage.getItem('netrota_active_test_session_v1');
    if (!raw) return false;
    const saved = JSON.parse(raw) as { currentIndex?: number; answers?: Record<string, number> };
    return saved.currentIndex === 1 && Object.keys(saved.answers ?? {}).length > 0;
  })).toBe(true);

  await page.reload();
  await openNav(page, 'Test Merkezi');
  await expect(page.getByText(/Soru 2\s*\//)).toBeVisible();
  await expect(page.locator('button[title="Devam Et"]')).toBeVisible();

  const savedAnswers = await page.evaluate(() => {
    const raw = localStorage.getItem('netrota_active_test_session_v1');
    return raw ? Object.keys((JSON.parse(raw) as { answers?: Record<string, number> }).answers ?? {}).length : 0;
  });
  expect(savedAnswers).toBeGreaterThan(0);
});

test('backup export produces a versioned JSON file and can be restored', async ({ page }) => {
  await page.goto('/');
  await openNav(page, 'Kullanıcı Paneli');
  await page.getByRole('button', { name: 'Yedek & Rapor' }).click();

  const downloadPromise = page.waitForEvent('download');
  await page.getByRole('button', { name: /Yedeği İndir/ }).click();
  const download = await downloadPromise;
  const downloadPath = await download.path();
  expect(downloadPath).toBeTruthy();

  const backup = JSON.parse(await readFile(downloadPath as string, 'utf8')) as { format?: string; schemaVersion?: number };
  expect(backup.format).toBe('netrota-studio-backup');
  expect(backup.schemaVersion).toBe(1);

  await page.locator('input[type="file"][accept="application/json"]').setInputFiles(downloadPath as string);
  await expect(page.getByText('Yedek dosyası başarıyla doğrulandı ve yüklendi.')).toBeVisible();
});

test('real Supabase login and manual cloud sync (requires a dedicated test account)', async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== 'desktop-chromium', 'Use the dedicated cloud account only in the desktop project.');
  test.skip(!email || !password, 'NETROTA_E2E_EMAIL and NETROTA_E2E_PASSWORD are not configured.');
  await page.goto('/');
  await openNav(page, 'Kullanıcı Paneli');
  await page.getByRole('button', { name: 'Yedek & Rapor' }).click();
  await page.getByLabel('E-posta adresi').fill(email as string);
  await page.getByLabel('Parola', { exact: true }).fill(password as string);
  await page.getByRole('button', { name: 'Hesabıma gir' }).click();

  await expect(page.getByText(email as string, { exact: true })).toBeVisible({ timeout: 20000 });
  await page.getByRole('button', { name: 'Şimdi eşitle' }).click();
  await expect(page.getByText('Bulut yedeği şimdi güncellendi.')).toBeVisible({ timeout: 20000 });
});
