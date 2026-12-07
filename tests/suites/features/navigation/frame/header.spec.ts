import { expect, test } from "@playwright/test";

import { question } from "~/platform/fixtures/catalog";

test("a página inicial mantém o cabeçalho operável pelo teclado", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await page.goto("/");

  await expect(page.getByRole("main").getByRole("heading", { level: 1 })).toContainText(
    /estudos/i,
  );
  await page.keyboard.press("Tab");

  await expect(page.getByRole("link", { name: /ir para o conteúdo/i })).toBeFocused();
  await page.keyboard.press("Enter");

  await expect(page.getByRole("main")).toBeFocused();
  expect(errors).toEqual([]);
});

test("a capa e a aula corretas aparecem diretamente no curso", async ({ page }) => {
  await page.goto("/aulas/matematica");

  await expect(
    page.getByRole("heading", { level: 1, name: "Matemática" }),
  ).toBeVisible();
  const cover = page.locator('img[src*="/art/courses/matematica.webp"]');

  await expect(cover).toBeVisible();
  await expect
    .poll(() => cover.evaluate((node) => (node as HTMLImageElement).naturalWidth))
    .toBeGreaterThan(0);

  expect(
    await page.locator("body").evaluate((node) => node.scrollWidth <= innerWidth + 1),
  ).toBe(true);
});

test("a página de questão mostra o enunciado com JavaScript desativado", async ({
  browser,
  baseURL,
}) => {
  const context = await browser.newContext({ baseURL, javaScriptEnabled: false });

  try {
    const page = await context.newPage();
    await page.goto(`/questoes/${question}`);

    await expect(
      page.getByText("Qual é a razão entre vinte e dez?", { exact: true }).first(),
    ).toBeVisible();
  } finally {
    await context.close();
  }
});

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
        offset:
          (search?.left ?? 0) + (search?.width ?? 0) / 2 - innerWidth / 2,
        overflow: document.documentElement.scrollWidth - innerWidth,
      };
    });

    expect(layout.before, `${width}px`).toBeGreaterThan(0);
    expect(layout.after, `${width}px`).toBeGreaterThan(0);
    expect(Math.abs(layout.offset), `${width}px`).toBeLessThan(1);
    expect(layout.overflow, `${width}px`).toBe(0);
  }
});
