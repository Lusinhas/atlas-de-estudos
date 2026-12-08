import { expect, test } from "@playwright/test";

test.use({ reducedMotion: "reduce" });

test("o catálogo preserva a busca global e normaliza os filtros nativos", async ({
  page,
  hasTouch,
}) => {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await page.goto("/questoes");

  if (hasTouch) {
    await page.getByRole("button", { name: "Buscar no Atlas" }).first().click();
  }

  const search = page.getByRole("combobox", { name: "Buscar em todo o Atlas" });
  await search.focus();
  await expect(page.getByRole("option", { name: /Biblioteca de aulas/ })).toBeVisible();
  await search.press("Escape");

  const main = page.getByRole("main");
  const field = main.getByRole("searchbox", { name: "Pesquisar" });
  await field.fill("  razão  ");
  await field.press("Enter");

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
  const missing = (name: string) =>
    expect(page.locator("main").getByRole("heading", { name })).toBeVisible();
  await missing("Nenhuma questão encontrada");
  await expect(notice).toHaveText("Tente outro termo ou remova um filtro.");

  await page.goto(`/questoes?tipos=redacao&anos=2026&busca=${query}&dificuldades=alta`);
  const workshop = notice.getByRole("link", {
    name: "propostas de redação na oficina",
  });
  await expect(workshop).toHaveAttribute("href", `/redacoes?anos=2026&busca=${query}`);
  await workshop.click();
  await expect(page.getByRole("heading", { name: "Oficina de redação" })).toBeVisible();

  const filtered = "Tente outro termo ou remova um filtro.";
  await missing("Nenhuma proposta encontrada");
  await expect(notice).toHaveText(filtered);
  await page.goto(`/redacoes/modelos?busca=${query}`);
  await missing("Nenhum modelo encontrado");
  await expect(notice).toHaveText(filtered);
  await page.goto(`/redacoes/repertorios?busca=${query}`);
  await missing("Nenhum repertório encontrado");
  await expect(notice).toHaveText("Tente outro termo de busca.");
});

test.describe("catálogo sem JavaScript", () => {
  test.use({ javaScriptEnabled: false });

  test("abre e recolhe os filtros adicionais pelo teclado", async ({ page }) => {
    await page.goto("/questoes");

    const opener = page
      .getByRole("button", { name: /^(Mais filtros|Filtros)/ })
      .filter({ visible: true });
    const solved = page.getByRole("group", { name: "Resolução" });
    await expect(solved).toBeHidden();
    await opener.focus();
    await opener.press("Enter");
    await expect(solved).toBeVisible();

    await page.keyboard.press("Escape");
    await expect(solved).toBeHidden();
    await expect(opener).toBeFocused();
  });
});
