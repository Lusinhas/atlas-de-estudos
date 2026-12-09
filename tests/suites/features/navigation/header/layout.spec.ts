import { expect, test } from "@playwright/test";
import { routes } from "~/features/rendering/routes/routes";

test("a busca fica centralizada e livre dos atalhos em qualquer largura", async ({
  page,
}) => {
  test.skip(
    (page.viewportSize()?.width ?? 0) < 1024,
    "A barra mostra a busca a partir de 1024 px.",
  );
  await page.goto("/aulas");

  for (let width = 1024; width <= 1700; width += 37) {
    await page.setViewportSize({ width, height: 800 });
    const layout = await page.evaluate(() => {
      const search = document.querySelector(".global-search")?.getBoundingClientRect();
      const brand = document.querySelector(".mast-start")?.getBoundingClientRect();
      const tools = document.querySelector(".mast-end")?.getBoundingClientRect();

      return {
        before: (search?.left ?? 0) - (brand?.right ?? 0),
        after: (tools?.left ?? 0) - (search?.right ?? 0),
        offset: (search?.left ?? 0) + (search?.width ?? 0) / 2 - innerWidth / 2,
        overflow: document.documentElement.scrollWidth - innerWidth,
      };
    });

    expect(layout.before, `${width}px`).toBeGreaterThan(0);
    expect(layout.after, `${width}px`).toBeGreaterThan(0);
    expect(Math.abs(layout.offset), `${width}px`).toBeLessThan(1);
    expect(layout.overflow, `${width}px`).toBe(0);
  }
});

test("o título da página ocupa a coluna antes de quebrar a linha", async ({ page }) => {
  test.skip(
    (page.viewportSize()?.width ?? 0) < 1024,
    "A coluna larga começa em 1024 px.",
  );
  const title = "Convocação para uma reunião de moradores do bairro";

  for (const [path, selector] of [
    ["/aulas", ".masthead h1"],
    [routes.leitura, "main .masthead h1"],
  ]) {
    await page.goto(path);
    const lines = await page
      .locator(selector)
      .first()
      .evaluate((heading, text) => {
        heading.textContent = text;
        const range = document.createRange();
        range.selectNodeContents(heading);

        return new Set([...range.getClientRects()].map((rect) => rect.top)).size;
      }, title);
    expect(lines, path).toBe(1);
  }
});
