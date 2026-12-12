import { expect, type Locator, type Page } from "@playwright/test";

export function accessDialog(page: Page, name?: string) {
  return page.getByRole("dialog", name ? { name } : undefined);
}

export async function openFromSidebar(page: Page, hasTouch: boolean, label: string) {
  if (hasTouch) {
    await page.getByRole("button", { name: "Abrir menu" }).click();
  }

  const trigger = page.locator(".side-foot").getByRole("link", { name: label });
  await trigger.click();

  return trigger;
}

export async function expectClosed(page: Page, dialog: Locator) {
  await expect(dialog).toHaveCount(0);
  await expect(page).not.toHaveURL(/[?&]acesso=/);
}

export async function fillCredentials(
  dialog: Locator,
  email: string,
  password: string,
) {
  await dialog.getByRole("textbox", { name: "E-mail", exact: true }).fill(email);
  await dialog.getByLabel("Senha", { exact: true }).fill(password);
  await dialog.getByRole("button", { name: "Entrar", exact: true }).click();
}

export async function expectOpenMotion(dialog: Locator, reduced: boolean) {
  const duration = await dialog.evaluate(
    (node) => getComputedStyle(node).transitionDuration,
  );

  expect(duration.split(",").some((value) => parseFloat(value) > 0)).toBe(!reduced);
}
