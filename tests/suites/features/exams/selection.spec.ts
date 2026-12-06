import { expect, test } from "@playwright/test";
import { closeBrowser, fixture } from "~/platform/hosting";

test("combina as bancas, anima cada marca e mantém os resultados no histórico", async ({
  page,
}) => {
  const site = await fixture();

  try {
    const db = await site.host.getD1Database("DB", "atlas-backend");
    for (const id of ["Litoral", "Serra"]) {
      await db.batch([
        db
          .prepare(`INSERT INTO institutions (id, slug, name, short_name, created_at)
          VALUES (?1, ?1, ?1, ?1, CURRENT_TIMESTAMP)`)
          .bind(id),
        db
          .prepare(`INSERT INTO exams (id, institution_id, title, year, question_count, metadata, created_at)
          VALUES (?1, ?1, ?1, 2026, 0, '{}', CURRENT_TIMESTAMP)`)
          .bind(id),
      ]);
    }

    await page.goto(new URL("/provas?anos=2026", site.origin).href);
    const board = (name: string) => page.getByRole("checkbox", { name, exact: true });
    const list = page.getByRole("list", { name: "Cadernos de prova" });
    const selected = () => new URL(page.url()).searchParams.getAll("instituicoes");
    const first = board("BL");
    const second = board("Litoral");
    await page.emulateMedia({ reducedMotion: "no-preference" });
    await first.focus();
    await first.press("Space");
    await expect(list.getByRole("listitem")).toHaveCount(1);

    const retained = await list.getByRole("listitem").evaluateHandle((row) => row);
    const motion = await second.evaluate((input) => {
      const mark = input.parentElement?.querySelector("svg");
      if (!mark) {
        throw new Error("O botão precisa de uma marca de seleção.");
      }

      getComputedStyle(mark).opacity;
      (input as HTMLInputElement).click();
      const animation = mark
        .getAnimations()
        .find(
          (item) =>
            item instanceof CSSTransition && item.transitionProperty === "opacity",
        );
      if (!animation) {
        throw new Error("A marca não animou.");
      }

      animation.pause();
      animation.currentTime = Number(animation.effect?.getTiming().duration) / 2;
      const opacity = Number(getComputedStyle(mark).opacity);
      animation.play();

      return opacity;
    });
    expect(motion).toBeGreaterThan(0);
    expect(motion).toBeLessThan(1);
    await expect(list.getByRole("listitem")).toHaveCount(2);
    await expect(list).toContainText("Caderno de aferição");
    await expect(list).toContainText("Litoral");
    expect(await retained.evaluate((row) => row.isConnected)).toBe(true);
    await expect(list).not.toContainText("Serra");
    expect(new Set(selected())).toEqual(new Set(["banca-local", "Litoral"]));

    await page.reload();
    await expect(first).toBeChecked();
    await expect(second).toBeChecked();
    await page.emulateMedia({ reducedMotion: "reduce" });
    await first.uncheck();
    await expect(list.getByRole("listitem")).toHaveCount(1);
    expect(
      await first
        .locator("..")
        .locator("svg")
        .evaluate((mark) => mark.getAnimations().length),
    ).toBe(0);
    await page.goBack();
    await expect(first).toBeChecked();
    await expect(list.getByRole("listitem")).toHaveCount(2);
    await page.goForward();
    await expect(first).not.toBeChecked();
    await expect(second).toBeChecked();
    await page.getByRole("link", { name: "Todas", exact: true }).click();
    await expect(list.getByRole("listitem")).toHaveCount(3);
    expect(selected()).toEqual([]);
    expect(new URL(page.url()).searchParams.get("anos")).toBe("2026");
  } finally {
    await closeBrowser(page, site);
  }
});

test.describe("sem JavaScript", () => {
  test.use({ javaScriptEnabled: false });

  test("envia o conjunto de instituições pelo formulário GET", async ({ page }) => {
    const site = await fixture();

    try {
      const db = await site.host.getD1Database("DB", "atlas-backend");
      await db
        .prepare(`INSERT INTO institutions (id, slug, name, short_name, created_at)
        VALUES ('serra', 'serra', 'Serra', 'Serra', CURRENT_TIMESTAMP)`)
        .run();
      await page.goto(new URL("/provas?anos=2026", site.origin).href);
      await page.getByRole("checkbox", { name: "BL", exact: true }).check();
      await page.getByRole("checkbox", { name: "Serra", exact: true }).check();
      await page.getByRole("button", { name: "Procurar provas" }).click();

      expect(new Set(new URL(page.url()).searchParams.getAll("instituicoes"))).toEqual(
        new Set(["banca-local", "serra"]),
      );
      await expect(page.getByRole("checkbox", { checked: true })).toHaveCount(2);
    } finally {
      await closeBrowser(page, site);
    }
  });
});
