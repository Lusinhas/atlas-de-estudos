import { expect, type Locator, type Page, test } from "@playwright/test";
import { enrol } from "~/features/study/support/student";
import { resolved } from "~/features/study/support/tokens";
import { lesson } from "~/platform/fixtures";
import { closeBrowser, fixture } from "~/platform/hosting";

const faint = "var(--text-faint)";
const success = "var(--success)";

test("a linha de aula preserva duração, título completo e progresso", async ({
  page,
}) => {
  const site = await fixture();

  try {
    const db = await site.host.getD1Database("DB", "atlas-backend");
    const update = db.prepare(
      "UPDATE lessons SET title = ?, reading_minutes = 18 WHERE id = ?",
    );
    const example = "Proporção direta, inversa e taxa fixa";
    const long = `${example} nas escalas de um mapa e nas medidas de um projeto`;
    const url = new URL("/treinos/matematica", site.origin);
    await enrol(page, site);

    for (const title of [example, long]) {
      await update.bind(title, lesson).run();
      await page.goto(url.href);

      const name = page.getByRole("link", { name: title, exact: true });
      const row = page.getByRole("listitem").filter({ has: name });
      const time = row.locator("time");
      await expect(name).toHaveAttribute("title", title);
      await expect(time).toHaveText("18 min de leitura");
      await expect(time).toHaveAttribute("datetime", "PT18M");

      const marker = row.locator("b").first();
      await settle(page);
      const number = await marker.boundingBox();
      const duration = await time.boundingBox();
      const box = await name.boundingBox();
      if (!number || !duration || !box) {
        throw new Error("A linha precisa mostrar número, título e duração.");
      }

      const center = (box.y + duration.y + duration.height) / 2;
      expect(Math.abs(center - number.y - number.height / 2)).toBeLessThan(1);
      expect(box.y + box.height).toBeLessThanOrEqual(duration.y);
      expect(Math.abs(box.x - duration.x)).toBeLessThan(1);
      const titleFits = await name.evaluate(
        (link) => link.scrollWidth <= link.clientWidth,
      );
      expect(titleFits).toBe(true);
      await expect
        .poll(() => page.evaluate(() => document.documentElement.scrollWidth))
        .toBe(page.viewportSize()?.width);

      if (title === example) {
        await expect(marker).toHaveCSS("color", await resolved(page, "color", faint));
        await row.getByRole("button", { name: /^Concluir:/ }).click();
      }

      await expect(marker).toHaveCSS("color", await resolved(page, "color", success));
      const completed = row.getByRole("button", { name: /^Concluída:/ });
      await expect(completed).toHaveText("Concluída");
      await expect(completed).toHaveAttribute("aria-pressed", "true");
      await expect(completed).toHaveCSS(
        "background-color",
        await resolved(page, "background-color", "var(--success-surface)"),
      );
      await expectApart(completed, name, row.getByRole("link", { name: "Ler aula" }));
      if (title === long && (page.viewportSize()?.width ?? 0) <= 720) {
        await name.tap();
      } else {
        await name.focus();
        await name.press("Enter");
      }
      await expect(page.getByRole("heading", { level: 1, name: title })).toBeVisible();
    }
  } finally {
    await closeBrowser(page, site);
  }
});

async function expectApart(toggle: Locator, title: Locator, read: Locator) {
  const [state, name, link] = await Promise.all(
    [toggle, title, read].map((item) => item.boundingBox()),
  );

  if (!state || !name || !link) {
    throw new Error("A linha precisa mostrar a conclusão, o título e o link.");
  }

  expect(state.x + state.width).toBeLessThanOrEqual(name.x);
  expect(link.x).toBeGreaterThan(state.x + state.width + 96);
}

async function settle(page: Page) {
  await page.evaluate(async () => {
    const moving = document
      .getAnimations()
      .filter(
        (animation) => animation.effect?.getComputedTiming().endTime !== Infinity,
      );

    await Promise.allSettled(moving.map((animation) => animation.finished));
  });
}
