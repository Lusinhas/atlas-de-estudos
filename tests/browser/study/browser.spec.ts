import { expect, test } from "@playwright/test";
import { question } from "./fixture";

test("abre o acervo e preserva a pesquisa na URL", async ({ page }) => {
  const response = await page.goto("/aulas");
  expect(response?.ok()).toBe(true);
  const html = await response?.text();
  expect(html).toContain("Biblioteca de aulas");
  expect(html).toContain("Buscar aulas");

  await expect(
    page.getByRole("heading", { name: "Biblioteca de aulas" }),
  ).toBeVisible();
  await page.getByRole("searchbox", { name: "Pesquisar", exact: true }).fill("funções");
  const filtered = page.waitForResponse(
    (response) =>
      new URL(response.url()).pathname === "/api/lessons" &&
      new URL(response.url()).searchParams.get("search") === "funções" &&
      response.ok(),
  );

  await page.getByRole("button", { name: "Buscar aulas" }).click();
  expect(await (await filtered).json()).toHaveProperty("items");
  await expect(page).toHaveURL(/\/aulas\?busca=fun%C3%A7%C3%B5es/);

  await page
    .getByRole("navigation", { name: "Seções de estudo" })
    .getByRole("link", { name: "Provas", exact: true })
    .click();
  await expect(page).toHaveURL(/\/provas$/);
  await expect(page.getByRole("link", { name: "Explorar simulados" })).toHaveAttribute(
    "href",
    "/simulados",
  );
});

test("revela uma pista por vez e relaciona um erro a outra questão", async ({
  page,
}) => {
  await question(page, "teste-pistas", [
    "Isole a incógnita.",
    "Substitua o valor encontrado.",
  ]);
  await page.route(
    (url) =>
      url.pathname === "/api/questions" &&
      url.searchParams.get("subjects") === "algebra",
    (route) =>
      route.fulfill({
        json: {
          items: [
            { id: "teste-pistas" },
            { id: "outra-questao", title: "Outra questão" },
          ],
        },
      }),
  );
  await page.goto("/questoes/teste-pistas");
  const first = page.getByText("Isole a incógnita.");
  const next = page.getByText("Substitua o valor encontrado.");
  await expect(first).not.toBeVisible();
  await expect(next).not.toBeVisible();

  await page.getByRole("button", { name: "Revelar primeira pista" }).click();
  await expect(first).toBeVisible();
  await expect(next).not.toBeVisible();

  await page.getByRole("button", { name: "Revelar próxima pista" }).click();
  await expect(next).toBeVisible();
  await page.getByText("Ver resolução", { exact: true }).click();
  await expect(page.getByText("A alternativa B resolve a equação.")).toBeVisible();

  await page.getByRole("radio", { name: "Alternativa A" }).check();
  await page.getByRole("button", { name: "Registrar resposta" }).click();
  await expect(
    page.getByRole("status").filter({ hasText: "Resposta incorreta" }),
  ).toBeVisible();
  await expect(
    page.getByRole("region", { name: "Revisar esta resposta" }),
  ).toBeVisible();
  await expect(
    page.getByRole("link", { name: "Praticar outra questão deste assunto" }),
  ).toHaveAttribute("href", "/questoes/outra-questao");
});

test("oferece resolução imediatamente quando a questão não tem pistas", async ({
  page,
}) => {
  await question(page, "teste-sem-pistas", []);
  await page.goto("/questoes/teste-sem-pistas");

  await expect(page.getByRole("button", { name: /Revelar.*pista/ })).toHaveCount(0);
  await page.getByText("Ver resolução", { exact: true }).click();
  await expect(page.getByText("A alternativa B resolve a equação.")).toBeVisible();
});
