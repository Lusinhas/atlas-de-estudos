import { expect, type Locator, test } from "@playwright/test";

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
      const results = page.locator("[data-catalog-results] [data-result-key]");
      const clear = form
        .getByRole("link", { name: "Limpar filtros" })
        .filter({ visible: true });

      await clear.focus();
      await page.keyboard.press("Enter");
      await expect(page).toHaveURL((url) => url.pathname === path && !url.search);
      await expect(search).toBeFocused();
      await expect(search).toHaveValue("");
      await expect(clear).toHaveCount(0);
      await expect(results).not.toHaveCount(0);

      if ((await form.locator(".filters-open").filter({ visible: true }).count()) > 0) {
        await page.keyboard.press("Tab");
        await expect(form.locator(":focus")).toHaveCount(1);
      }
    });
  }
});

test("no celular, a busca e o botão Filtros dividem uma linha e abrem a folha", {
  tag: "@celular",
}, async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });

  for (const path of ["/questoes", "/provas", "/redacoes"]) {
    await page.goto(path);
    const form = page.locator("form[data-catalog-filter]");
    const field = await form
      .getByRole("searchbox", { name: "Pesquisar" })
      .boundingBox();
    const open = form.getByRole("button", { name: /^Filtros/ });
    const button = await open.boundingBox();

    expect(button?.x).toBeGreaterThan((field?.x ?? 0) + (field?.width ?? 0));
    expect((button?.y ?? 0) + (button?.height ?? 0) / 2).toBeCloseTo(
      (field?.y ?? 0) + (field?.height ?? 0) / 2,
      0,
    );
    await expect(page.locator("[data-result-key]").first()).toBeInViewport();

    await open.click();
    const sheet = page.getByRole("dialog", { name: "Filtros" });
    await expect(sheet).toBeVisible();
    await expect(sheet.getByRole("button", { name: "Aplicar" })).toBeInViewport();
    await page.keyboard.press("Escape");
    await expect(sheet).toBeHidden();
    await expect(open).toBeFocused();
  }
});

test("os filtros extras abrem num painel sobre a lista e contam no botão", async ({
  page,
}, { project }) => {
  test.skip(project.name === "celular", "No celular, os filtros ficam na folha.");
  await page.goto("/questoes");
  const results = page.locator("[data-catalog-results]");
  const before = await results.boundingBox();
  const more = page.getByRole("button", { name: /^Mais filtros/ });
  const kind = (panel: Locator, name: RegExp) =>
    panel.getByRole("group", { name: "Tipo" }).getByRole("radio", { name });

  await more.click();
  let panel = page.getByRole("dialog", { name: "Mais filtros" });
  await expect(panel).toBeVisible();
  expect((await results.boundingBox())?.y).toBe(before?.y);
  await kind(panel, /^Objetiva/).check();
  await panel.getByRole("button", { name: "Aplicar" }).click();

  await expect(page).toHaveURL(/tipos=objetiva/);
  await expect(panel).toBeHidden();
  await expect(more).toHaveText("Mais filtros (1)");
  await more.click();
  panel = page.getByRole("dialog", { name: "Mais filtros (1)" });
  await kind(panel, /^Todos/).check();
  await panel.getByRole("button", { name: "Aplicar" }).click();
  await expect(page).toHaveURL((url) => !url.searchParams.has("tipos"));
  await expect(more).toHaveText("Mais filtros");
});
