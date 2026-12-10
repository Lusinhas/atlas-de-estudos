import { expect, type Locator, type Page, test } from "@playwright/test";
import { routes } from "~/features/rendering/routes/routes";
import { hydrated } from "~/platform/browser";

test.beforeEach(async ({ page }, { project }) => {
  test.skip(
    project.name === "celular",
    "No celular, a barra do topo rola com a página.",
  );
  await page.setViewportSize({
    width: page.viewportSize()?.width ?? 1280,
    height: 560,
  });
  await page.goto(routes.leitura);
  await hydrated(field(page));
});

test("digitar na busca do topo não rola a página", async ({ page }) => {
  const input = field(page);
  const top = await scrollDown(page);

  await press(page, input);
  await expect(input).toBeFocused();

  for (const key of "medida") {
    await page.keyboard.type(key);
    await expect.poll(() => page.evaluate(() => scrollY)).toBe(top);
  }

  await expect(input).toHaveValue("medida");
});

test("o atalho / leva à busca do topo sem rolar a página", async ({ page }) => {
  const input = field(page);
  const top = await scrollDown(page);

  await page.keyboard.press("/");
  await expect(input).toBeFocused();
  await page.keyboard.type("me");
  await expect.poll(() => page.evaluate(() => scrollY)).toBe(top);
});

function field(page: Page) {
  return page.locator("#busca-global input[name=busca]");
}

async function scrollDown(page: Page) {
  await page.evaluate(() => window.scrollTo({ top: 200, behavior: "instant" }));
  const top = await page.evaluate(() => scrollY);

  expect(top).toBeGreaterThan(100);

  return top;
}

async function press(page: Page, target: Locator) {
  const box = await target.boundingBox();

  if (!box) {
    throw new Error("O campo da busca precisa estar na tela.");
  }

  await page.mouse.click(box.x + Math.min(24, box.width / 2), box.y + box.height / 2);
}
