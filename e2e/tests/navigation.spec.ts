import { test, expect } from '../fixtures/auth.fixture';

test.describe('Navigation', () => {
  test('sidebar navigates to all pages', async ({ authenticatedPage: page }) => {
    // Dashboard should be the default page
    await expect(page).toHaveURL('/');

    // Navigate to Transacoes
    await page.click('text=Transações');
    await expect(page).toHaveURL('/transacoes');

    // Navigate to Cartões
    await page.click('text=Cartões');
    await expect(page).toHaveURL('/cartoes');

    // Navigate to Fixos
    await page.click('text=Fixos');
    await expect(page).toHaveURL('/gastosfixos');

    // Navigate to Relatórios
    await page.click('text=Relatórios');
    await expect(page).toHaveURL('/relatorios');

    // Navigate to Ajustes
    await page.click('text=Ajustes');
    await expect(page).toHaveURL('/configuracoes');
  });

  test('unknown route redirects to dashboard', async ({ authenticatedPage: page }) => {
    await page.goto('/nonexistent-route-12345');
    await expect(page).toHaveURL('/');
  });
});
