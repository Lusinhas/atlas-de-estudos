import { expect, test } from "@playwright/test";
import { question } from "~/platform/fixtures";

test("a página inicial mantém o cabeçalho operável pelo teclado", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await page.goto("/");

  await expect(page.getByRole("main").getByRole("heading", { level: 1 })).toContainText(
    /vestibular/i,
  );
  await page.keyboard.press("Tab");

  await expect(page.getByRole("link", { name: /ir para o conteúdo/i })).toBeFocused();
  await page.keyboard.press("Enter");

  await expect(page.getByRole("main")).toBeFocused();
  expect(errors).toEqual([]);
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

test("no celular, a marca da barra tem alvo de 44 px", async ({ page }) => {
  test.skip(
    (page.viewportSize()?.width ?? 0) > 720,
    "O alvo maior vale para o celular.",
  );
  await page.goto("/aulas");
  const brand = page.getByRole("banner").getByRole("link", { name: /, início$/ });

  for (const width of [320, 390, 430]) {
    await page.setViewportSize({ width, height: 800 });
    expect((await brand.boundingBox())?.height, `${width}px`).toBeGreaterThanOrEqual(
      44,
    );
  }
});
