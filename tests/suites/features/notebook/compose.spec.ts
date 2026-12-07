import { expect, test } from "@playwright/test";

test("a anotação livre abre no caderno, salva e devolve o foco ao botão", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/caderno");

  const toggle = page.getByRole("button", { name: "Nova anotação" });
  await expect(toggle).toHaveAttribute("aria-expanded", "false");
  await toggle.click();
  await expect(toggle).toHaveAttribute("aria-expanded", "true");

  const title = page.getByRole("textbox", { name: "Título", exact: true });
  await expect(title).toBeFocused();
  await title.fill("Plano da semana");
  await page
    .getByRole("textbox", { name: "Anotação", exact: true })
    .fill("Revisar as escalas na sexta.");
  await page.getByRole("button", { name: "Salvar anotação" }).click();

  await expect(page.locator(".toast-card")).toContainText("Anotação salva.");
  await expect(toggle).toBeFocused();
  await expect(toggle).toHaveAttribute("aria-expanded", "false");
  await expect(title).toHaveCount(0);
  await expect(
    page.getByRole("article").filter({ hasText: "Revisar as escalas na sexta." }),
  ).toContainText("Plano da semana");
});

test("cancelar a anotação recolhe o painel sem gravar nada", async ({ page }) => {
  await page.goto("/caderno");

  const toggle = page.getByRole("button", { name: "Nova anotação" });
  await toggle.click();
  await page.getByRole("textbox", { name: "Título", exact: true }).fill("Rascunho");
  await page.getByRole("button", { name: "Cancelar" }).click();

  await expect(toggle).toBeFocused();
  await expect(page.locator("#nb-compose")).toHaveAttribute("inert", "");
  await expect(page.getByRole("heading", { name: "Comece seu caderno" })).toBeVisible();
});
