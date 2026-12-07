import { expect, type Locator, type Page, test } from "@playwright/test";
import { enrol } from "~/features/study/support/student";
import { resolved } from "~/features/study/support/tokens";
import { lesson } from "~/platform/fixtures";
import { closeBrowser, fixture } from "~/platform/hosting";

test("a atividade do treino é uma linha de lista com a conclusão em caixa circular", async ({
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
      const check = row.getByRole("checkbox", { name: /^Concluir: Ler aula/ });
      await expect(row.getByText(title, { exact: true })).toHaveAttribute(
        "title",
        title,
      );
      await expect(time).toHaveText("18 min de leitura");
      await expect(time).toHaveAttribute("datetime", "PT18M");
      await expect(row.getByText("Ler aula", { exact: true })).toHaveCount(0);
      await settle(page);
      await expectAligned(page, row, name);

      if (title === example) {
        await expect(check).not.toBeChecked();
        await check.check();
      }

      await expect(check).toBeChecked();
      await expect(row.getByText("Concluída", { exact: true })).toBeVisible();
      await expect(row.getByText(title, { exact: true })).toHaveCSS(
        "color",
        await resolved(page, "color", "var(--text-soft)"),
      );
      await expectApart(row.locator(".st-check"), name);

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

async function expectAligned(page: Page, row: Locator, name: Locator) {
  const check = await row.locator(".st-check").boundingBox();
  const title = await name.boundingBox();

  if (!check || !title) {
    throw new Error("A linha precisa mostrar a conclusão e o título.");
  }

  expect(check.width).toBeGreaterThanOrEqual(44);
  expect(check.height).toBeGreaterThanOrEqual(44);
  expect(
    Math.abs(check.y + check.height / 2 - (title.y + title.height / 2)),
  ).toBeLessThan(12);
  await expect
    .poll(() => page.evaluate(() => document.documentElement.scrollWidth))
    .toBe(page.viewportSize()?.width);
}

async function expectApart(check: Locator, link: Locator) {
  const [box, row] = await Promise.all([check.boundingBox(), link.boundingBox()]);

  if (!box || !row) {
    throw new Error("A linha precisa mostrar a conclusão e o link.");
  }

  expect(box.x + box.width).toBeLessThanOrEqual(row.x + 1);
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
