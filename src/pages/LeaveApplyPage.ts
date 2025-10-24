import { Page, expect } from '@playwright/test';

export class LeaveApplyPage {
  constructor(private page: Page) {}

  async assertLoaded() {
  const heading = this.page.getByRole('heading', { name: /apply leave/i }).first();
  const formHasLeaveType = this.page.locator('form.oxd-form').filter({ hasText: /leave type/i }).first();
  if (await heading.isVisible().catch(() => false)) return;
  await expect(formHasLeaveType).toBeVisible({ timeout: 20000 });
}

  // Label "Leave Type" -> contenedor de select -> input de texto de la opción seleccionada
  leaveTypeField() {
  return this.page
    .locator('label:has-text("Leave Type")')
    .locator('..')
    .locator('.oxd-select-text')
    .first(); // ← importante en strict mode
}

  leaveTypeTextInput() {
  return this.page.locator('.oxd-select-text-input').first();
}

  optionByText(name: string) {
    // Lista de opciones del dropdown
    return this.page.getByRole('option', { name, exact: true });
  }

  fromDateInput() {
    // OrangeHRM usa inputs con placeholder yyyy-mm-dd
    return this.page.locator('input[placeholder="yyyy-mm-dd"]').first();
  }

  toDateInput() {
    return this.page.locator('input[placeholder="yyyy-mm-dd"]').nth(1);
  }

  commentTextarea() {
    return this.page.locator('textarea[placeholder*="Type comment"]')
      .or(this.page.getByLabel(/comments?/i));
  }

  submitButton() {
    return this.page.getByRole('button', { name: /apply|submit/i });
  }

  toast() {
    return this.page.locator('.oxd-toast, .oxd-alert-content');
  }

  async assertNoLeaveTypesMessage(): Promise<boolean> {
  const noTypesMsg = this.page.getByText(/no leave types with leave balance/i);
  if (await noTypesMsg.isVisible({ timeout: 3000 }).catch(() => false)) {
    return true;
  }
  return false;
}

  async selectLeaveType(value: string) {
  await this.leaveTypeField().click();

  // Espera la lista de opciones (listbox del dropdown)
  const listbox = this.page.locator('[role="listbox"]');
  await listbox.waitFor({ state: 'visible', timeout: 5000 }).catch(() => {});

  const option = this.page.getByRole('option', { name: value, exact: true });

  try {
    await option.click({ timeout: 1500 });
  } catch {
    // Fallback: si no existe esa opción, elige la primera disponible
    const firstOption = this.page.getByRole('option').first();
    await expect(firstOption).toBeVisible({ timeout: 3000 });
    await firstOption.click();
  }
}

  private async setDate(input: any, iso: string) {
    await input.click();
    // reemplaza totalmente el valor aunque sea readonly + máscara
    await this.page.keyboard.press('Control+A');
    await input.fill(iso);
    await this.page.keyboard.press('Enter');
  }

  async setDates(fromISO: string, toISO: string) {
    await this.setDate(this.fromDateInput(), fromISO);
    await this.setDate(this.toDateInput(), toISO);
  }

  async setComment(text: string) {
    await this.commentTextarea().fill(text);
  }

  async submit() {
    await this.submitButton().click();
  }

  async assertApplied() {
    await expect(this.toast()).toBeVisible({ timeout: 15000 });
    await expect(this.toast()).toContainText(/success|submitted|saved/i);
  }

  // Abre el dropdown y cuenta opciones; si no hay, cierra con Escape
async hasLeaveTypes(): Promise<boolean> {
  await this.leaveTypeField().click();
  await this.page.locator('[role="listbox"]').waitFor({ state: 'visible', timeout: 3000 }).catch(() => {});
  const count = await this.page.getByRole('option').count().catch(() => 0);
  await this.page.keyboard.press('Escape').catch(() => {});
  return count > 0;
}

  
}
