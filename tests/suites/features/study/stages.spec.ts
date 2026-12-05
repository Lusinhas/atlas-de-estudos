import { expect, type Locator, test } from "@playwright/test";
import { closeBrowser, fixture } from "~/platform/hosting";

test("a escolha de etapa acompanha o progresso e responde ao teclado", async ({
  page,
}) => {
  const site = await fixture();

  try {
    const db = await site.host.getD1Database("DB", "atlas-backend");
    await db
      .prepare(`
        INSERT INTO training_stages (id, track_id, slug, title, position, created_at)
        VALUES ('escala', 'trilha', 'escala', 'Escala e proporção', 2, CURRENT_TIMESTAMP)
      `)
      .run();
    await page.goto(new URL("/treinos/matematica", site.origin).href);

    const choice = page.getByRole("combobox", { name: "Escolher etapa" });
    const progress = page.getByRole("progressbar", { name: "Seu progresso" });
    const arrow = page.locator(".st-progress .pr-select svg");
    await expect(choice.getByRole("option")).toHaveCount(2);
    await page
      .getByRole("button", { name: /^Concluir:/ })
      .first()
      .click();
    await expect(progress).toHaveAttribute("value", "1");

    const field = await bounds(choice);
    const icon = await bounds(arrow);
    const bar = await bounds(progress);
    expect(
      Math.abs(icon.y + icon.height / 2 - field.y - field.height / 2),
    ).toBeLessThan(1);
    expect(icon.x + icon.width).toBeLessThan(field.x + field.width);
    expect(field.height).toBeGreaterThanOrEqual(44);

    if ((page.viewportSize()?.width ?? 0) <= 720) {
      expect(bar.y + bar.height).toBeLessThan(field.y);
    } else {
      expect(bar.x + bar.width).toBeLessThan(field.x);
    }

    await choice.focus();
    await choice.press("ArrowDown");
    await expect(page).toHaveURL(/\?etapa=escala$/);
    await expect(
      page.getByRole("heading", { name: "Escala e proporção" }),
    ).toBeVisible();
    await expect(progress).toHaveAttribute("value", "1");

    await page.emulateMedia({ forcedColors: "active" });
    await expect(arrow).toBeHidden();
    await expect(choice).toHaveCSS("appearance", "auto");
    await choice.focus();
    await choice.press("ArrowUp");
    await expect(page).toHaveURL(/\?etapa=medicao$/);
  } finally {
    await closeBrowser(page, site);
  }
});

async function bounds(locator: Locator) {
  await expect(locator).toBeVisible();
  const box = await locator.boundingBox();

  if (!box) {
    throw new Error("O controle precisa estar visível para conferir sua posição.");
  }

  return box;
}
