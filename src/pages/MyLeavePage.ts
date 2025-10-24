import { Page, expect } from '@playwright/test';

export class MyLeavePage {
  constructor(private page: Page) {}

  async assertLoaded() {
    await expect(this.page.getByRole('heading', { name: /my leave/i }))
      .toBeVisible({ timeout: 15000 });
  }

  fromDateFilter() {
    return this.page.locator('form').locator('input[placeholder="yyyy-mm-dd"]').first();
  }

  toDateFilter() {
    return this.page.locator('form').locator('input[placeholder="yyyy-mm-dd"]').nth(1);
  }

  async setFilterDates(fromISO: string, toISO: string) {
    await this.fromDateFilter().click();
    await this.page.keyboard.press('Control+A');
    await this.fromDateFilter().fill(fromISO);
    await this.page.keyboard.press('Enter');

    await this.toDateFilter().click();
    await this.page.keyboard.press('Control+A');
    await this.toDateFilter().fill(toISO);
    await this.page.keyboard.press('Enter');
  }

  searchButton() {
    return this.page.getByRole('button', { name: /search/i });
  }

  resultsTable() {
    return this.page.locator('.oxd-table-body');
  }

  rows() {
    return this.resultsTable().locator('.oxd-table-card');
  }

  async search(fromISO: string, toISO: string) {
    await this.setFilterDates(fromISO, toISO);
    await this.searchButton().click();
  }

  async expectAtLeastOneRow() {
    await expect(this.rows().first()).toBeVisible({ timeout: 15000 });
  }

  async expectRowWithDate(iso: string) {
    // La fecha suele mostrarse en una de las columnas; toleramos formatos
    await expect(this.resultsTable().getByText(iso, { exact: false }))
      .toBeVisible({ timeout: 15000 });
  }

  async expectRowContaining(text: string) {
    await expect(this.resultsTable().getByText(text, { exact: false }))
      .toBeVisible({ timeout: 15000 });
  }
}
