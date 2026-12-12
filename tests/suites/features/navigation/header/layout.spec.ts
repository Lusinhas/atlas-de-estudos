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

test("o painel do trilho distingue a página e cabe em janelas baixas", async ({
  page,
  hasTouch,
}) => {
  test.skip(hasTouch, "A gaveta do celular mantém os links na coluna.");
  await page.setViewportSize({ width: 1100, height: 354 });
  await page.goto("/provas");
  const nav = page.getByRole("navigation", { name: "Seções de estudo" });
  const exams = nav.getByRole("button", { name: "Subseções de Provas" });
  const training = nav.getByRole("button", { name: "Subseções de Treinos" });

  await exams.click();
  const archive = nav.getByRole("link", { name: "Arquivo de provas" });
  await expect(archive).toHaveAttribute("aria-current", "page");
  await expect(archive.locator('[data-glyph="check"]')).toBeVisible();
  await expect(nav.locator(".side-sub-title", { hasText: "Provas" })).toBeVisible();

  await training.click();
  await expect(archive).toBeHidden();
  const panel = nav.locator(".side-group[data-flyout] .side-sub-wrap");
  await expect(panel).toBeInViewport({ ratio: 1 });
  await expect(panel.getByRole("link")).toHaveCount(2);
  const last = panel.getByRole("link", { name: "Estratégias de prova" });
  await last.hover();
  await expect(last.locator('[data-glyph="arrow"]')).toHaveCSS("opacity", "1");
  await page.keyboard.press("Escape");
  await expect(training).toBeFocused();
});
