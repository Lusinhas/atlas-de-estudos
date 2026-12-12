import { expect, type Locator, type Page } from "@playwright/test";
import { editor } from "~/platform/fixtures";

export async function sidebar(page: Page) {
  if ((page.viewportSize()?.width ?? 0) < 1024) {
    await page.getByRole("button", { name: "Abrir menu", exact: true }).click();
  }

  return page.locator("#secoes");
}

export async function expectAccount(side: Locator) {
  const user = side.getByRole("button", { name: `Menu da conta de ${editor}` });

  await expect(user).toBeVisible();
  await expect(side.locator(".side-visitor")).toHaveCount(0);
  await expect(side.getByRole("link", { name: /^Entrar/ })).toHaveCount(0);
  await expect(side.getByRole("link", { name: "Criar conta" })).toHaveCount(0);
  await expect(side.getByRole("link", { name: "Acesso da equipe" })).toHaveCount(0);
}
