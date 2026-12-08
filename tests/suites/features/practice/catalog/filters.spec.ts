import { expect, type Locator, test } from "@playwright/test";

const catalogs = [
  "/questoes",
  "/provas",
  "/redacoes",
  "/redacoes/modelos",
  "/redacoes/repertorios",
];

test.use({ reducedMotion: "reduce" });

const applied: Record<string, string> = {
  "/questoes": "?anos=2026",
  "/provas": "?anos=2026",
  "/redacoes": "?anos=2026",
};

test("limpar filtros pelo teclado leva o foco ao campo de busca de cada catálogo", async ({
  page,
}, { project }) => {
  for (const path of catalogs) {
    await test.step(path, async () => {
      const phone = project.name === "celular";
      const query = phone ? applied[path] : "?busca=consulta-sem-correspondencia";
      if (!query) {
        return;
      }

      await page.goto(`${path}${query}`);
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

test("no celular, a busca e o botão Filtros dividem uma linha e abrem a folha", async ({
  page,
}) => {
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
  const area = (panel: Locator, name: RegExp) =>
    panel.getByRole("group", { name: "Área" }).getByRole("radio", { name });

  await more.click();
  let panel = page.getByRole("dialog", { name: "Mais filtros" });
  await expect(panel).toBeVisible();
  expect((await results.boundingBox())?.y).toBe(before?.y);
  await area(panel, /^Matemática/).check();
  await panel.getByRole("button", { name: "Aplicar" }).click();

  await expect(page).toHaveURL(/areas=matematica/);
  await expect(panel).toBeHidden();
  await expect(more).toHaveText("Mais filtros (1)");
  await more.click();
  panel = page.getByRole("dialog", { name: "Mais filtros (1)" });
  await area(panel, /^Todas/).check();
  await panel.getByRole("button", { name: "Aplicar" }).click();
  await expect(page).toHaveURL((url) => !url.searchParams.has("areas"));
  await expect(more).toHaveText("Mais filtros");
});
