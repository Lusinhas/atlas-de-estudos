import { expect, test } from "@playwright/test";

import { lesson, questionId } from "../study/fixture";

test("baixa dados e figura reais, responde sem rede e remove apenas o pacote", async ({
  context,
  page,
}) => {
  const reader = "/caderno/sem-rede/leitor";

  for (const path of [reader, reader + ".html"]) {
    const url = `${path}?aula=${lesson}`;
    const response = await page.request.get(url, { maxRedirects: 0 });

    expect(response.status()).toBe(200);
    expect(response.headers()["content-type"]).toContain("text/html");
    expect(await response.text()).toContain("Leitura sem rede");
  }

  await page.goto(`/caderno/sem-rede?aula=${lesson}`);
  await page.getByRole("button", { name: "Consultar tamanho" }).click();
  await page.getByRole("button", { name: "Confirmar download" }).click();
  const saved = page.getByRole("link", { name: "Abrir sem rede" });
  await expect(saved).toBeVisible();

  const link = await saved.getAttribute("href");
  if (!link) {
    throw new Error("O download deve oferecer um endereço para o leitor.");
  }
  await page.waitForFunction(() => navigator.serviceWorker.controller !== null);

  await context.setOffline(true);
  await page.goto(link);
  await expect(page.getByText("Compare grandezas proporcionais.")).toBeVisible();
  const image = page.getByRole("img", { name: "Figura local da aula" }).first();
  await expect(image).toBeVisible();
  await expect
    .poll(() => image.evaluate((node: HTMLImageElement) => node.naturalWidth))
    .toBeGreaterThan(0);

  const exercise = page.locator(`#questao-${questionId(1)}`);
  const choice = exercise.getByRole("radio", { name: /Segunda alternativa/ });
  await choice.check();
  await exercise.getByRole("button", { name: "Registrar resposta" }).click();
  await expect(exercise.getByRole("status")).toContainText("Resposta correta");
  await page.reload();
  await expect(choice).toBeChecked();

  const savedAddress = `${reader}?aula=${lesson}`;
  await page.goto(savedAddress);
  await expect(page).toHaveURL(new RegExp(`${reader}\\?aula=`));
  await expect(choice).toBeChecked();

  await page.goto("/caderno/sem-rede/leitor.html");
  await page.getByRole("button", { name: "Excluir Frações" }).click();
  await expect(page.getByRole("link", { name: "Frações", exact: true })).toHaveCount(0);
  await page.goto(link);
  await expect(
    page.getByText("Esta aula não está mais salva neste aparelho."),
  ).toBeVisible();
  await context.setOffline(false);
  await page.goto("/caderno");
  await expect(page.getByText(/BB 2025 · Questão 1/).first()).toBeVisible();
});

test("não publica um pacote se a figura não puder ser baixada", async ({ page }) => {
  await page.route("**/api/assets/media/browser-offline.svg", (route) => route.abort());
  await page.goto(`/caderno/sem-rede?aula=${lesson}`);

  await page.getByRole("button", { name: "Consultar tamanho" }).click();
  await page.getByRole("button", { name: "Confirmar download" }).click();
  await expect(
    page.getByText(
      /figura não pôde|falha ao baixar|erro ao baixar|Load failed|Failed to fetch/i,
    ),
  ).toBeVisible();
  await expect(page.getByText("Você ainda não baixou um conjunto.")).toBeVisible();
  await expect(page.getByRole("link", { name: "Abrir sem rede" })).toHaveCount(0);
});
