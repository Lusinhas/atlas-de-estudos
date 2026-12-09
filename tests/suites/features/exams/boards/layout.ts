import { expect, type Locator, type Page } from "@playwright/test";
import type { Miniflare } from "miniflare";
import { viewport } from "~/features/rendering/routes/viewport";

type Database = Awaited<ReturnType<Miniflare["getD1Database"]>>;

export function addBoard(
  db: Database,
  id: string,
  name: string,
  year = 2026,
  phase = "",
) {
  return db.batch([
    db
      .prepare(`INSERT INTO institutions (id, slug, name, short_name, created_at)
        VALUES (?1, ?1, ?2, ?2, CURRENT_TIMESTAMP)`)
      .bind(id, name),
    db
      .prepare(`INSERT INTO exams (id, institution_id, title, year, phase, question_count,
        metadata, created_at)
        VALUES (?1, ?1, ?2, ?3, ?4, 0, '{}', CURRENT_TIMESTAMP)`)
      .bind(id, name, year, phase),
  ]);
}

export function onPhone(page: Page) {
  return (page.viewportSize()?.width ?? 0) <= 720;
}

export async function openBoards(page: Page) {
  const bar = page.locator("form[data-filter-bar]");

  if (onPhone(page)) {
    await bar.getByRole("button", { name: /^Filtros/ }).click();
    const sheet = page.getByRole("dialog", { name: "Filtros" });
    await expect(sheet).toBeVisible();

    return sheet.getByRole("group", { name: "Instituição" });
  }

  await bar.getByRole("button", { name: /^Instituição/ }).click();
  const menu = bar.getByRole("list", { name: "Instituição" });
  await expect(menu).toBeVisible();

  return menu;
}

export function board(page: Page, container: Locator, name: string) {
  const role = onPhone(page) ? "checkbox" : "link";
  const label = name.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

  return container.getByRole(role, { name: new RegExp(`^${label}( [\\d.]+)?$`) });
}

export async function apply(page: Page) {
  if (onPhone(page)) {
    await page
      .getByRole("dialog", { name: "Filtros" })
      .getByRole("button", {
        name: "Aplicar",
      })
      .click();
  }
}

export async function boardsLayout(container: Locator) {
  const { overflow } = await viewport(container.page(), 0);
  const measured = await container.evaluate((region) => {
    const bounds = region.getBoundingClientRect();
    const options = [...region.querySelectorAll("a, label")].filter(
      (option) => option.getBoundingClientRect().height > 0,
    );

    return {
      inside:
        bounds.left >= 0 &&
        bounds.right <= innerWidth &&
        options.every((option) => {
          const box = option.getBoundingClientRect();
          return box.left >= bounds.left - 1 && box.right <= bounds.right + 1;
        }),
      tall: options.every((option) => option.getBoundingClientRect().height >= 32),
    };
  });

  return { ...measured, overflow };
}
