import { expect, test } from "@playwright/test";

const listings = [
  "/provas",
  "/questoes",
  "/redacoes",
  "/redacoes/modelos",
  "/redacoes/repertorios",
];

for (const path of listings) {
  test(`troca os resultados de ${path} junto com a barra de filtros`, async ({
    page,
  }) => {
    await page.emulateMedia({ reducedMotion: "no-preference" });
    await page.goto(path);
    const region = page.locator("[data-catalog-results]");
    const rows = region.locator("[data-result-key]");
    const count = await rows.count();
    expect(count).toBeGreaterThan(0);
    const form = page.locator("[data-catalog-filter]");
    const motion = await page.evaluateHandle(() => {
      const history = { rows: [] as number[][], swaps: [] as string[] };
      const animate = Element.prototype.animate;
      const start = document.startViewTransition.bind(document);

      Element.prototype.animate = function (keyframes, options) {
        if (this.hasAttribute("data-result-key") && Array.isArray(keyframes)) {
          history.rows.push(keyframes.map((frame) => Number(frame.opacity)));
        }

        return animate.call(this, keyframes, options);
      };
      document.startViewTransition = ((options: StartViewTransitionOptions) => {
        history.swaps.push(
          Array.isArray(options?.types) ? options.types.join("+") : "",
        );

        return start(options);
      }) as typeof document.startViewTransition;

      return history;
    });

    const search = form.getByRole("searchbox", { name: "Pesquisar" });
    await search.fill("zzzzinexistente");
    await search.press("Enter");
    await expect(rows).toHaveCount(0);
    await search.fill("");
    await search.press("Enter");
    await expect(rows).toHaveCount(count);
    expect(await motion.jsonValue()).toEqual({
      rows: [],
      swaps: ["atlas-swap", "atlas-swap"],
    });

    await page.emulateMedia({ reducedMotion: "reduce" });
    await motion.evaluate((history) => {
      history.rows.length = 0;
      history.swaps.length = 0;
    });
    await page.goBack();
    await expect(rows).toHaveCount(0);
    await page.goForward();
    await expect(rows).toHaveCount(count);
    expect(await motion.jsonValue()).toEqual({ rows: [], swaps: [] });
  });
}

test("troca os resultados de /aulas sem esvaziar a lista", async ({ page }) => {
  await page.goto("/aulas?busca=Unidades");
  const region = page.locator("[data-catalog-results]");
  const rows = region.locator("[data-result-key]");
  await expect(rows).toHaveCount(1);
  await page.evaluate(() => {
    document.documentElement.dataset.sameDocument = "true";
  });

  const search = page.locator("[data-catalog-filter]").getByRole("searchbox", {
    name: "Pesquisar",
  });
  await search.fill("desenho");
  await search.press("Enter");

  await expect(page).toHaveURL(/busca=desenho/);
  await expect(rows).toHaveCount(1);
  await expect(rows.first()).toContainText("Unidades do desenho");
  await expect(region.getByRole("heading", { level: 2 })).toHaveCount(1);
  await expect(page.locator("html[data-same-document]")).toHaveCount(1);
});
