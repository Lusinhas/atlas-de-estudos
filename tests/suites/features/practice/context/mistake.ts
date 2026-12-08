import { expect, type Page } from "@playwright/test";

export async function answerWrong(page: Page) {
  await page.getByRole("radio", { name: /A Um/ }).check();
  await page.getByRole("button", { name: "Registrar resposta" }).click();
  await expect(page.getByText("Resposta incorreta", { exact: true })).toBeVisible();
  await page.getByRole("radio", { name: "Cálculo" }).check();
  await page.getByRole("button", { name: "Salvar motivo" }).click();

  const notice = page.locator(".toast-card", { hasText: "Motivo salvo." });
  await expect(notice).toBeVisible();

  return notice;
}
