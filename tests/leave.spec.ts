import { test, expect } from '@playwright/test';
import { LoginPage } from '../src/pages/LoginPage';
import { DashboardPage } from '../src/pages/DashboardPage';
import { LeaveApplyPage } from '../src/pages/LeaveApplyPage';
import { MyLeavePage } from '../src/pages/MyLeavePage';
import { credentials, leaveTypeExample } from '../src/data/testData';

test.describe('Leave Module - Apply / My Leave', () => {
  test('Crear licencia (hoy→hoy) y verificarla en My Leave', async ({ page }) => {
    test.setTimeout(180_000);

    // Login igual que la prueba 1
    const login = new LoginPage(page);
    const dashboard = new DashboardPage(page);

    await login.goto();
    await login.assertOnLoginPage();
    await login.login(credentials.username, credentials.password);

    await Promise.race([
      page.waitForURL(/\/web\/index.php\/.*/i, { timeout: 10_000 }).catch(() => {}),
      page.waitForLoadState('domcontentloaded').catch(() => {}),
      page.waitForTimeout(3000)
    ]);

    await dashboard.assertLoaded();

    // Ir a Apply Leave
const apply = new LeaveApplyPage(page);
await dashboard.openApplyLeave();
await apply.assertLoaded();

// Caso A: aparece banner de “No Leave Types…”
if (await apply.assertNoLeaveTypesMessage()) {
  test.skip(true, 'No hay tipos de licencia configurados en la instancia demo.');
  return;
}

// Caso B: no hay opciones en el dropdown
const tiposDisponibles = await apply.hasLeaveTypes();
if (!tiposDisponibles) {
  test.skip(true, 'El dropdown de Leave Type no tiene opciones (sin saldo/permisos).');
  return;
}

// Caso C: sí hay tipos → flujo normal
try {
  await apply.selectLeaveType(leaveTypeExample);
} catch {
  await apply.leaveTypeField().click();
  const firstOption = page.getByRole('option').first();
  await expect(firstOption).toBeVisible({ timeout: 3000 });
  await firstOption.click();
}

    // Seleccionar tipo de licencia
    try {
      await apply.selectLeaveType(leaveTypeExample);
    } catch {
      await apply.leaveTypeField().click();
      const firstOption = page.getByRole('option').first();
      await expect(firstOption).toBeVisible({ timeout: 3000 });
      await firstOption.click();
    }

    // Fechas hoy → hoy
    const today = new Date();
    const yyyy = today.getFullYear();
    const mm = String(today.getMonth() + 1).padStart(2, '0');
    const dd = String(today.getDate()).padStart(2, '0');
    const todayISO = `${yyyy}-${mm}-${dd}`;

    await apply.setDates(todayISO, todayISO);
    await apply.setComment(`AutoCheck ${todayISO}`);
    await apply.submit();
    await apply.assertApplied();

    // Verificar en My Leave
    const myLeave = new MyLeavePage(page);
    await dashboard.openMyLeave();
    await myLeave.assertLoaded();
    await myLeave.search(todayISO, todayISO);

    await myLeave.expectAtLeastOneRow();
    await myLeave.expectRowWithDate(todayISO); // cambia por expectRowContaining('Pending') si tu tabla no muestra la fecha literal
  });
});
