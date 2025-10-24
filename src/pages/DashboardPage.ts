import { Page, expect } from '@playwright/test';

export class DashboardPage {
  constructor(private page: Page) {}

  private sidepanel() {
    return this.page.locator('aside.oxd-sidepanel'); // sidebar de OrangeHRM
  }

  private menuLink(name: string) {
    // links del menú lateral: Dashboard, PIM, Leave, etc.
    return this.page.getByRole('link', { name: new RegExp(`^${name}$`, 'i') });
  }

  // Algunos widgets típicos del dashboard (cualquiera que aparezca nos sirve)
  private dashboardWidget() {
    return this.page
      .getByRole('heading', { name: /time at work|quick launch|my actions|employees on leave today/i })
      .or(this.page.locator('.oxd-layout-context')); // contenedor principal
  }

  async assertLoaded() {
    // 1) Asegura que cargó el layout con el sidebar
    await expect(this.sidepanel()).toBeVisible({ timeout: 20000 });
    await expect(this.menuLink('Dashboard')).toBeVisible();

    // 2) Si no estamos en /dashboard, navega allí con un click de menú
    const isOnDashboard = /\/dashboard(\/index)?\/?$/i.test(this.page.url());
    if (!isOnDashboard) {
      await this.menuLink('Dashboard').click();
      await this.page.waitForURL(/\/dashboard(\/index)?\/?$/i, { timeout: 20000 });
    }

    // 3) Confirma que algún widget/área del Dashboard esté visible
    await expect(this.dashboardWidget()).toBeVisible({ timeout: 20000 });
  }

  async openApplyLeave() {
    // Click al menú lateral
    await this.menuLink('Leave').click();

    // Espera breve al topbar (si no sale, no bloquea)
    await this.page.locator('.oxd-topbar-body-nav').waitFor({ state: 'visible', timeout: 1500 }).catch(() => {});

    // Intenta el submenú 1.5s; si no, navega por URL directa sin “networkidle”
    const applyLink = this.page.getByRole('link', { name: /^Apply$/i });
    try {
      await applyLink.click({ timeout: 1500 });
    } catch {
      await this.page.goto('https://opensource-demo.orangehrmlive.com/web/index.php/leave/applyLeave', {
        waitUntil: 'load',
        timeout: 15000
      });
    }
  }

  async openMyLeave() {
    await this.menuLink('Leave').click();
    await this.page.locator('.oxd-topbar-body-nav').waitFor({ state: 'visible', timeout: 1500 }).catch(() => {});

    const myLeaveLink = this.page.getByRole('link', { name: /My Leave/i });
    try {
      await myLeaveLink.click({ timeout: 1500 });
    } catch {
      await this.page.goto('https://opensource-demo.orangehrmlive.com/web/index.php/leave/viewMyLeaveList', {
        waitUntil: 'load',
        timeout: 15000
      });
    }
  }
}
