import { expect, type Locator, type Page, test } from "@playwright/test";
import { settled } from "~/platform/browser";

test("no celular, o menu da documentação fecha com Escape, toque fora e histórico", async ({
  page,
  hasTouch,
}) => {
  test.skip(!hasTouch, "As seções ficam no menu apenas no celular.");
  await page.goto("/api/docs");
  const header = page.getByRole("banner");
  const drawer = page.locator("#secoes");
  const toggle = header.getByRole("button", { name: "Abrir menu", exact: true });
  const lessons = page
    .getByRole("navigation", { name: "Seções de estudo" })
    .getByRole("link", { name: "Aulas" });

  await toggle.click();
  await expect(lessons).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(drawer).toBeHidden();
  await expect(toggle).toBeFocused();

  await toggle.tap();
  await expect(lessons).toBeVisible();
  await tapBeside(page, drawer);
  await expect(drawer).toBeHidden();
  await expect(lessons).toBeHidden();

  await toggle.tap();
  await expect(drawer).toBeVisible();
  await page.evaluate(() => {
    window.dispatchEvent(new PageTransitionEvent("pageshow", { persisted: true }));
  });
  await expect(drawer).toBeHidden();
  await expect(toggle).toBeVisible();
});

async function tapBeside(page: Page, drawer: Locator) {
  await settled(drawer);
  const edge = await drawer.boundingBox();
  const size = page.viewportSize();

  if (!edge || !size) {
    throw new Error("O menu aberto e a janela precisam ter dimensões.");
  }

  await page.touchscreen.tap((edge.x + edge.width + size.width) / 2, size.height / 2);
}
