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

test("no celular, a busca ocupa uma linha e os filtros abrem numa folha", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });

  for (const path of ["/questoes", "/provas", "/redacoes"]) {
    await page.goto(path);
    const form = page.locator("form[data-catalog-filter]");
    const field = await form.locator(".pr-search").boundingBox();
    const open = form.getByRole("button", { name: /^Filtros/ });
    const submit = form.locator(".pr-filter-submit");
    const [left, right] = [await open.boundingBox(), await submit.boundingBox()];

    expect(left?.x).toBeCloseTo(field?.x ?? Number.NaN, 0);
    expect((right?.x ?? 0) + (right?.width ?? 0)).toBeCloseTo(
      (field?.x ?? 0) + (field?.width ?? 0),
      0,
    );
    expect(left?.y).toBeCloseTo(right?.y ?? Number.NaN, 0);
    await expect(page.locator("[data-result-key]").first()).toBeInViewport();

    await open.click();
    const sheet = page.getByRole("group", { name: "Filtros", exact: true });
    await expect(sheet).toBeVisible();
    await expect(
      sheet.getByRole("button", { name: "Aplicar filtros" }),
    ).toBeInViewport();
    await page.keyboard.press("Escape");
    await expect(sheet).toBeHidden();
    await expect(open).toBeFocused();
  }
});

test("os filtros extras abrem num painel sobre a lista e viram etiquetas", async ({
  page,
}, { project }) => {
  test.skip(project.name === "celular", "No celular, os filtros ficam na folha.");
  await page.goto("/questoes");
  const results = page.locator("[data-catalog-results]");
  const before = await results.boundingBox();
  const more = page.getByRole("button", { name: /^Mais filtros/ });

  await more.click();
  const panel = page.getByRole("group", { name: "Mais filtros" });
  await expect(panel).toBeVisible();
  await expect(more.locator(".count")).toBeHidden();
  expect((await results.boundingBox())?.y).toBe(before?.y);
  await panel.getByRole("combobox", { name: "Área" }).selectOption("matematica");
  await expect(more.locator(".count")).toBeVisible();
  await panel.getByRole("button", { name: "Aplicar filtros" }).click();

  await expect(page).toHaveURL(/areas=matematica/);
  const chip = results.getByRole("link", { name: "Remover filtro Área: Matemática" });
  await expect(chip).toBeVisible();
  await page.keyboard.press("Escape");
  await chip.click();
  await expect(page).toHaveURL((url) => !url.searchParams.has("areas"));
  await expect(page.locator('select[name="areas"]')).toHaveValue("");
});
