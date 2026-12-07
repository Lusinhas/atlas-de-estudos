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

test("a ilustração entra uma vez e respeita a preferência de movimento", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/");

  const artwork = page.locator('main img[src$="/student.png"]');
  const duration = () =>
    artwork.evaluate((node) => {
      const style = getComputedStyle(node);
      return {
        duration: style.animationDuration,
        repeats: style.animationIterationCount,
      };
    });

  expect(await duration()).toEqual({ duration: "0.56s", repeats: "1" });
  const title = page.getByRole("heading", { level: 1 });

  expect(await title.evaluate((node) => getComputedStyle(node).animationDuration)).toBe(
    "0.28s",
  );

  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect
    .poll(() => artwork.evaluate((node) => getComputedStyle(node).animationName))
    .toBe("none");
});

test("a busca do cabeçalho continua livre dos atalhos em qualquer largura", async ({
  page,
}) => {
  test.skip(
    (page.viewportSize()?.width ?? 0) < 861,
    "O cabeçalho largo começa em 861 px.",
  );
  await page.goto("/aulas");

  for (let width = 861; width <= 1600; width += 37) {
    await page.setViewportSize({ width, height: 800 });
    const layout = await page.evaluate(() => {
      const finder = document.querySelector(".finder")?.getBoundingClientRect();
      const first = document.querySelector(".mast-tools a")?.getBoundingClientRect();
      const button = document.querySelector(".finder > button");
      const box = button?.getBoundingClientRect();
      const hit =
        box && document.elementFromPoint(box.x + box.width / 2, box.y + box.height / 2);

      return {
        gap: (first?.left ?? 0) - (finder?.right ?? 0),
        hit: !!button && !!hit && button.contains(hit),
        overflow: document.documentElement.scrollWidth - innerWidth,
      };
    });

    expect(layout.gap, `${width}px`).toBeGreaterThanOrEqual(0);
    expect(layout.hit, `${width}px`).toBe(true);
    expect(layout.overflow, `${width}px`).toBe(0);
  }
});
