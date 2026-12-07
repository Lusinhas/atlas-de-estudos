import { expect, test } from "@playwright/test";

test("o formulário mantém a fase de um link mesmo sem ela no catálogo", async ({
  page,
}) => {
  await page.goto("/questoes?fases=Etapa+%C3%BAnica");
  await page
    .getByRole("button", { name: /^(Mais filtros|Filtros)/ })
    .filter({ visible: true })
    .click();

  const phase = page.getByRole("combobox", { name: "Fase", exact: true });

  await expect(phase).toHaveValue("Etapa única");
  await page.keyboard.press("Escape");
  await page.getByRole("searchbox", { name: "Pesquisar" }).fill("razão");
  await page.getByRole("button", { name: "Buscar questões" }).click();

  await expect(page).toHaveURL(
    (url) =>
      url.searchParams.get("busca") === "razão" &&
      url.searchParams.get("fases") === "Etapa única",
  );
  await expect(page.locator('select[name="fases"]')).toHaveValue("Etapa única");
});

test("a busca demorada mostra a faixa até a chegada dos resultados", async ({
  page,
}) => {
  const term = "termo-sem-questoes";
  const reduced = page.viewportSize()?.width === 390;
  await page.emulateMedia({ reducedMotion: reduced ? "reduce" : "no-preference" });
  await page.goto("/questoes");

  const send = Promise.withResolvers<void>();
  await page.route(
    (url) => url.pathname === "/questoes" && url.searchParams.get("busca") === term,
    async (route) => {
      await send.promise;
      await route.continue();
    },
  );
  const main = page.getByRole("main");
  const results = main.locator("[data-catalog-results]");
  await main.getByRole("searchbox", { name: "Pesquisar" }).fill(term);
  const search = main.getByRole("button", { name: "Buscar questões" }).click();

  try {
    await expect(results).toHaveAttribute("aria-busy", "true");
    expect(
      await main.evaluate((node) => {
        const bar = getComputedStyle(node, "::before");
        return [bar.content, bar.position, bar.height, bar.animationName];
      }),
    ).toEqual(['""', "fixed", "3px", reduced ? "none" : "atlas-loading"]);
  } finally {
    send.resolve();
    await search;
  }

  await expect(results.getByRole("status")).toHaveText(
    "Nenhuma questão corresponde a esses filtros.",
  );
  await expect(results).not.toHaveAttribute("aria-busy", "true");
  expect(
    await main.evaluate((node) => getComputedStyle(node, "::before").content),
  ).toBe("none");
});
