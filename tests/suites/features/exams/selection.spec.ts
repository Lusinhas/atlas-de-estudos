import { expect, type Page } from "@playwright/test";
import { test } from "~/platform/hosting/site";
import { apply, board, onPhone, openBoards } from "./layout";

async function choose(page: Page, name: string) {
  const boards = await openBoards(page);

  await board(page, boards, name).click();
  await apply(page);
}

test("combina as bancas, atualiza a lista no lugar e mantém o histórico", async ({
  page,
  site,
}) => {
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
  const list = page.getByRole("list", { name: "Cadernos de prova" });
  const rows = list.getByRole("listitem");
  const selected = () =>
    new Set(new URL(page.url()).searchParams.getAll("instituicoes"));
  await expect(rows).toHaveCount(3);

  await choose(page, "BL");
  await expect(rows).toHaveCount(1);
  const retained = await rows.evaluateHandle((row) => row);
  await choose(page, "Litoral");
  await expect(rows).toHaveCount(2);
  await expect(list).toContainText("Caderno de aferição");
  await expect(list).toContainText("Litoral");
  await expect(list).not.toContainText("Serra");
  expect(await retained.evaluate((row) => row.isConnected)).toBe(true);
  expect(selected()).toEqual(new Set(["banca-local", "Litoral"]));
  await expect(page.locator("[data-filter-status]")).toHaveText("2 provas");

  const summary = onPhone(page) ? /^Filtros \(3\)/ : /^Instituição: BL \+1/;
  await page.reload();
  await expect(page.getByRole("button", { name: summary })).toBeVisible();
  await page.goBack();
  await expect(rows).toHaveCount(1);
  expect(selected()).toEqual(new Set(["banca-local"]));
  await page.goForward();
  await expect(rows).toHaveCount(2);

  if (onPhone(page)) {
    await page.getByRole("link", { name: "Remover filtro Instituição: BL" }).click();
    await expect(rows).toHaveCount(1);
    expect(selected()).toEqual(new Set(["Litoral"]));
    return;
  }

  await openBoards(page);
  await page.getByRole("link", { name: "Todas", exact: true }).click();
  await expect(rows).toHaveCount(3);
  expect(selected()).toEqual(new Set());
  expect(new URL(page.url()).searchParams.get("anos")).toBe("2026");
});

test.describe("sem JavaScript", () => {
  test.use({ javaScriptEnabled: false });

  test("envia o conjunto de instituições por links e pelo formulário GET", async ({
    page,
    site,
  }) => {
    const db = await site.host.getD1Database("DB", "atlas-backend");
    await db
      .prepare(`INSERT INTO institutions (id, slug, name, short_name, created_at)
        VALUES ('serra', 'serra', 'Serra', 'Serra', CURRENT_TIMESTAMP)`)
      .run();
    await page.goto(new URL("/provas?anos=2026", site.origin).href);
    await choose(page, "BL");
    await choose(page, "Serra");

    expect(new Set(new URL(page.url()).searchParams.getAll("instituicoes"))).toEqual(
      new Set(["banca-local", "serra"]),
    );
    expect(new URL(page.url()).searchParams.get("anos")).toBe("2026");
    const boards = await openBoards(page);
    const marked = onPhone(page)
      ? boards.getByRole("checkbox", { checked: true })
      : boards.locator("a[aria-current]");
    await expect(marked).toHaveCount(2);
  });
});
