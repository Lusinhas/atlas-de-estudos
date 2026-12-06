import { expect, test } from "@playwright/test";

const listings = [
  "/provas",
  "/questoes",
  "/redacoes",
  "/redacoes/modelos",
  "/redacoes/repertorios",
];

for (const path of listings) {
  test(`anima a saída e a volta dos resultados em ${path}`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "no-preference" });
    await page.goto(path);
    const region = page.locator("[data-catalog-results]");
    const rows = region.locator("[data-result-key]");
    const count = await rows.count();
    expect(count).toBeGreaterThan(0);
    const form = page.locator("[data-catalog-filter]");
    const phases = await page.evaluateHandle(() => {
      const history: number[][] = [];
      const animate = Element.prototype.animate;
      Element.prototype.animate = function (keyframes, options) {
        const effect = animate.call(this, keyframes, options);
        if (this.hasAttribute("data-result-key") && Array.isArray(keyframes)) {
          history.push(keyframes.map((frame) => Number(frame.opacity)));
        }

        return effect;
      };
      return history;
    });

    await form.getByRole("searchbox").fill("zzzzinexistente");
    await form.getByRole("button", { name: /Buscar|Procurar/ }).click();
    await expect(rows).toHaveCount(0);
    await form.getByRole("link", { name: "Limpar filtros" }).click();
    await expect(rows).toHaveCount(count);
    expect(await phases.jsonValue()).toEqual(
      expect.arrayContaining([
        [1, 0],
        [0, 1],
      ]),
    );

    await page.emulateMedia({ reducedMotion: "reduce" });
    await phases.evaluate((history) => {
      history.length = 0;
    });
    await page.goBack();
    await expect(rows).toHaveCount(0);
    await page.goForward();
    await expect(rows).toHaveCount(count);
    expect(await phases.jsonValue()).toEqual([]);
  });
}
