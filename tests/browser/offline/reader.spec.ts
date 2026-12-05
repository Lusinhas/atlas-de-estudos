import { expect, test } from "@playwright/test";
import { mockOffline } from "./fixture";

test("abre a aula e a mídia sem rede, guarda a resposta e remove só o material", async ({
  context,
  page,
}) => {
  await mockOffline(page);
  await page.goto("/caderno/sem-rede");

  await page.getByRole("button", { name: "Preparar download" }).click();
  await page.getByRole("button", { name: "Baixar aula" }).click();
  const saved = page.getByRole("link", { name: "Proporções na prática" });
  await expect(saved).toBeVisible();

  const link = await saved.getAttribute("href");
  if (!link) {
    throw new Error("A aula baixada deve ter um endereço no leitor.");
  }

  await page.waitForFunction(() => navigator.serviceWorker.controller !== null);
  await context.setOffline(true);
  await page.goto(link);
  await expect(page.getByText("Compare grandezas proporcionais.")).toBeVisible();
  const image = page.getByRole("img", { name: "Figura local da aula" });
  await expect(image).toBeVisible();
  await expect
    .poll(() => image.evaluate((el) => (el as HTMLImageElement).naturalWidth))
    .toBe(1);

  await page.getByRole("radio", { name: "Alternativa A" }).check();
  await page.getByRole("button", { name: "Registrar resposta" }).click();
  await expect(
    page.getByText("Resposta correta. Registro salvo no caderno."),
  ).toBeVisible();
  await page.reload();
  await expect(page.getByRole("radio", { name: "Alternativa A" })).toBeChecked();

  await page.goto("/caderno/sem-rede");
  await page.getByRole("button", { name: "Remover material baixado" }).click();
  await expect(saved).toHaveCount(0);
  await page.goto(link);
  await expect(page.getByRole("alert")).toContainText("Esta aula não está baixada");
  await context.setOffline(false);
  await page.goto("/caderno");
  await expect(page.getByText("Questão 1", { exact: true })).toBeVisible();
});

test("não publica um pacote se um dos arquivos falhar", async ({ page }) => {
  await mockOffline(page, { failMedia: true });
  await page.goto("/caderno/sem-rede");

  await page.getByRole("button", { name: "Preparar download" }).click();
  await page.getByRole("button", { name: "Baixar aula" }).click();
  await expect(
    page.getByText("Não foi possível baixar todos os arquivos da aula."),
  ).toBeVisible();
  await expect(page.getByText("Nenhuma aula baixada neste aparelho.")).toBeVisible();
  await expect(page.getByRole("link", { name: "Proporções na prática" })).toHaveCount(
    0,
  );
});
