import { expect, test } from "@playwright/test";
import { closeBrowser, fixture } from "~/platform/hosting";

test("o formulário mantém a fase de um link mesmo sem ela no catálogo", async ({
  page,
}) => {
  await page.goto("/questoes?fases=Etapa+%C3%BAnica");
  const bar = page.locator("form[data-filter-bar]");
  const phase = bar.getByRole("radio", { name: "Etapa única", exact: true });
  const open = bar
    .getByRole("button", { name: /^(Mais filtros|Filtros)/ })
    .filter({ visible: true });
  await open.click();

  await expect(phase).toBeChecked();
  await page.keyboard.press("Escape");
  const search = bar.getByRole("searchbox", { name: "Pesquisar" });
  await search.fill("razão");
  await search.press("Enter");

  await expect(page).toHaveURL(
    (url) =>
      url.searchParams.get("busca") === "razão" &&
      url.searchParams.get("fases") === "Etapa única",
  );
  await open.click();
  await expect(phase).toBeChecked();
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
  const field = main.getByRole("searchbox", { name: "Pesquisar" });
  await field.fill(term);
  const search = field.press("Enter");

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

  await expect(
    results.getByRole("heading", { name: "Nenhuma questão encontrada" }),
  ).toBeVisible();
  await expect(results.getByRole("status")).toHaveText(
    "Tente outro termo ou remova um filtro.",
  );
  await expect(results).not.toHaveAttribute("aria-busy", "true");
  await expect(results.locator("h2")).toHaveText("0 questões encontradas");
  expect(
    await main.evaluate((node) => getComputedStyle(node, "::before").content),
  ).toBe("none");
});

test("sem acervo, os cabeçalhos de questões e provas omitem as bancas", async ({
  page,
}) => {
  const site = await fixture(0, false);

  try {
    for (const path of ["/questoes", "/provas"]) {
      await page.goto(site.origin + path);
      const header = page.locator("main .masthead");

      await expect(header.getByRole("heading", { level: 1 })).toBeVisible();
      await expect(header.locator(".masthead-meta")).toHaveCount(0);
      await expect(page.locator("[data-catalog-results] h2")).toHaveText(/^0 /);
    }
  } finally {
    await closeBrowser(page, site);
  }
});
