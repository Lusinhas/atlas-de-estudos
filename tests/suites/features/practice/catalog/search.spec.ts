import { expect, test } from "@playwright/test";

test.use({ reducedMotion: "reduce" });

test("o catálogo preserva a busca global e normaliza os filtros nativos", async ({
  page,
}) => {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await page.goto("/questoes");

  const sheet = page.getByRole("button", { name: "Buscar no Atlas" });
  if (await sheet.isVisible()) {
    await sheet.click();
  }

  const search = page.getByRole("combobox", { name: "Buscar em todo o Atlas" });
  await search.focus();
  await expect(page.getByRole("option", { name: /Biblioteca de aulas/ })).toBeVisible();
  await search.press("Escape");

  const main = page.getByRole("main");
  await main.getByRole("searchbox", { name: "Pesquisar" }).fill("  razão  ");
  await main.getByRole("button", { name: "Buscar questões" }).click();

  await expect(page).toHaveURL(/\/questoes\?busca=raz%C3%A3o$/);
  await expect(main.getByRole("link", { name: /Resolver/ })).toBeVisible();
  expect(errors).toEqual([]);
});

test("as coleções explicam uma busca sem resultados e a questão de redação encaminha à oficina", async ({
  page,
}) => {
  const query = "consulta-sem-correspondencia";
  await page.goto(`/questoes?busca=${query}`);
  const notice = page.locator("main").getByRole("status");
  await expect(notice).toHaveText("Nenhuma questão corresponde a esses filtros.");

  await page.goto(`/questoes?tipos=redacao&anos=2026&busca=${query}&dificuldades=alta`);
  const workshop = notice.getByRole("link", {
    name: "propostas de redação na oficina",
  });
  await expect(workshop).toHaveAttribute("href", `/redacoes?anos=2026&busca=${query}`);
  await workshop.click();
  await expect(page.getByRole("heading", { name: "Oficina de redação" })).toBeVisible();

  const text = "Nenhum resultado nesta seleção. Ajuste a busca ou limpe os filtros.";
  await expect(notice).toHaveText(text);
  for (const path of ["/redacoes/modelos", "/redacoes/repertorios"]) {
    await page.goto(`${path}?busca=${query}`);
    await expect(notice).toHaveText(text);
  }
});

test.describe("catálogo sem JavaScript", () => {
  test.use({ javaScriptEnabled: false });

  test("abre e recolhe os filtros adicionais pelo teclado", async ({ page }) => {
    await page.goto("/questoes");

    const opener = page
      .getByRole("button", { name: /^(Mais filtros|Filtros)/ })
      .filter({ visible: true });
    const sort = page.getByRole("combobox", { name: "Ordenação" });
    await expect(sort).toBeHidden();
    await opener.focus();
    await opener.press("Enter");
    await expect(sort).toBeVisible();

    await page.keyboard.press("Escape");
    await expect(sort).toBeHidden();
    await expect(opener).toBeFocused();
  });
});
