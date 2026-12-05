import { expect, test } from "@playwright/test";

import { question } from "../support/catalog";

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
  expect(await duration()).toEqual({ duration: "0.45s", repeats: "1" });
  const title = page.getByRole("heading", { level: 1 });
  expect(
    await title.evaluate(
      (node) => getComputedStyle(node.parentElement ?? node).animationDuration,
    ),
  ).toBe("0.36s");

  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect
    .poll(() => artwork.evaluate((node) => getComputedStyle(node).animationName))
    .toBe("none");
});

test("o atalho de sincronização mantém o rótulo em uma linha", async ({ page }) => {
  const widths =
    page.viewportSize()?.width === 390 ? [320, 360, 375, 390] : [721, 850, 1024, 1440];
  const header = page.getByRole("banner");
  const link = header.getByRole("link", { name: "Sincronizar aparelhos" });
  await page.goto("/");
  await page.evaluate(() => document.fonts.ready);

  for (const width of widths) {
    await page.setViewportSize({ width, height: 844 });
    await expect(link).toBeVisible();
    const metrics = await link.evaluate((anchor) => {
      const label = anchor.querySelector("span");
      const icon = anchor.querySelector("svg");

      if (!label || !icon) {
        throw new Error("O atalho precisa de texto e ícone.");
      }
      const range = document.createRange();
      range.selectNodeContents(label);
      const bounds = anchor.getBoundingClientRect();
      const text = range.getBoundingClientRect();

      return {
        visible: text.width > 0,
        lines: range.getClientRects().length,
        fits:
          text.right <= bounds.right && icon.getBoundingClientRect().right < text.left,
        inViewport: bounds.left >= 0 && bounds.right <= innerWidth,
      };
    });
    expect(metrics).toEqual({ visible: true, lines: 1, fits: true, inViewport: true });
  }

  await link.click();
  await expect(page).toHaveURL(/\/sincronizar$/);
});
