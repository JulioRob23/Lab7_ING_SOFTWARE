import { test, expect } from '@playwright/test';
import { LoginPage } from '../src/pages/LoginPage';
import { DashboardPage } from '../src/pages/DashboardPage';
import { credentials } from '../src/data/testData';

test.describe('Login', () => {
  test('Login válido redirige a Dashboard', async ({ page }) => {
    test.setTimeout(120_000);

    const login = new LoginPage(page);
    const dashboard = new DashboardPage(page);

    await login.goto();
    await login.assertOnLoginPage();
    await login.login(credentials.username, credentials.password);

    // Deja que termine cualquier redirección inicial (sin networkidle)
    await Promise.race([
      page.waitForURL(/\/web\/index.php\/.*/i, { timeout: 10_000 }).catch(() => {}),
      page.waitForLoadState('domcontentloaded').catch(() => {}),
      page.waitForTimeout(3000)
    ]);

    // Ahora valida/navega al Dashboard con la lógica robusta del Page Object
    await dashboard.assertLoaded();

    await expect(page).toHaveURL(/\/dashboard(\/index)?\/?$/i);
  });
});
