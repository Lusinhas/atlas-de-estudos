import { expect, test } from "@playwright/test";

const catalogs = [
  "/questoes",
  "/provas",
  "/redacoes",
  "/redacoes/modelos",
  "/redacoes/repertorios",
];

test.use({ reducedMotion: "reduce" });

test("limpar filtros pelo teclado leva o foco ao campo de busca de cada catálogo", async ({
  page,
}) => {
  for (const path of catalogs) {
    await test.step(path, async () => {
      await page.goto(`${path}?busca=consulta-sem-correspondencia`);
      const form = page.locator("form[data-catalog-filter]");
      const search = form.getByRole("searchbox", { name: "Pesquisar" });
      const clear = form.getByRole("link", { name: "Limpar filtros" });
      const results = page.locator("[data-catalog-results] [data-result-key]");

      await clear.focus();
      await page.keyboard.press("Enter");
      await expect(page).toHaveURL((url) => url.pathname === path && !url.search);
      await expect(search).toBeFocused();
      await expect(search).toHaveValue("");
      await expect(clear).toBeHidden();
      await expect(results).not.toHaveCount(0);

      await page.keyboard.press("Tab");
      await expect(form.locator(":focus")).toHaveCount(1);
    });
  }
});

test("no celular, o botão de busca acompanha a largura dos campos", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });

  for (const path of ["/questoes", "/provas", "/redacoes"]) {
    await page.goto(path);
    const form = page.locator("form[data-catalog-filter]");
    const search = form.getByRole("searchbox", { name: "Pesquisar" });
    const field = await search.boundingBox();
    const submit = await form.locator("button[type=submit]").boundingBox();

    expect(submit?.x).toBeCloseTo(field?.x ?? Number.NaN, 0);
    expect(submit?.width).toBeCloseTo(field?.width ?? Number.NaN, 0);
  }
});
