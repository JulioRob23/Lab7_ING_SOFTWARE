import { Page, expect } from '@playwright/test';

export class LoginPage {
  constructor(private page: Page) {}

  // Intentos por orden (root primero para dejar que el sitio redirija solo)
  private candidates = [
    'https://opensource-demo.orangehrmlive.com/',                       // root (SPA redirige a login)
    'https://opensource-demo.orangehrmlive.com/web/index.php/auth/login',
    'https://opensource-demo.orangehrmlive.com/web/index.php/auth/login/',
    'https://opensource-demo.orangehrmlive.com/index.php/auth/login',
    'https://opensource-demo.orangehrmlive.com/index.php/auth/login/'
  ];

  usernameInput() { return this.page.locator('input[name="username"]'); }
  passwordInput() { return this.page.locator('input[name="password"]'); }
  loginButton()   { return this.page.locator('button[type="submit"]');  }

  async goto() {
    let lastError: unknown = null;

    for (const url of this.candidates) {
      try {
        const resp = await this.page.goto(url, { waitUntil: 'load' });
        // Si hay respuesta y es 4xx/5xx, intenta la siguiente
        if (resp && !resp.ok()) continue;

        // Da respiro para que el SPA hidrate
        await this.page.waitForLoadState('networkidle', { timeout: 10000 }).catch(() => {});

        // ¿Existe el input? si sí, ya estamos en login
        const visible = await this.usernameInput().isVisible().catch(() => false);
        if (visible) return;

        // Si no lo ve aún, espera explícitamente a que aparezca
        await this.usernameInput().waitFor({ state: 'visible', timeout: 8000 });
        return;
      } catch (e) {
        lastError = e;
        // intenta con la siguiente URL
      }
    }

    // Ninguna URL funcionó: lanza un error con pistas
    const title = await this.page.title().catch(() => '(sin título)');
    throw new Error(
      `No se encontró el formulario de login tras probar varias rutas.\n` +
      `URL actual: ${this.page.url()}\n` +
      `Title: ${title}\n` +
      `Último error: ${String(lastError)}`
    );
  }

  async login(username: string, password: string) {
    await this.usernameInput().fill(username);
    await this.passwordInput().fill(password);
    await this.loginButton().click();
  }

  async assertOnLoginPage() {
    await expect(this.usernameInput()).toBeVisible({ timeout: 15000 });
    await expect(this.loginButton()).toBeVisible();
  }
}
