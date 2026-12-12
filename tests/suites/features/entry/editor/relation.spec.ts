import { expect } from "@playwright/test";
import { enterTeam } from "~/platform/accounts";
import { question } from "~/platform/fixtures";
import { test } from "~/platform/hosting/site";

test.use({ trace: "off", video: "off", screenshot: "off" });

test("a prova vinculada é buscada no servidor além das cem primeiras", async ({
  page,
  site,
}) => {
  const db = await site.host.getD1Database("DB", "atlas-backend");
  const insert = db.prepare(`
    INSERT INTO exams (
        id, institution_id, year, title, question_count, metadata, created_at
    )
    VALUES (?, 'banca', ?, ?, 0, '{}', ?)
  `);
  const fillers = Array.from({ length: 120 }, (_, index) =>
    insert.bind(`extra-${index}`, 1800 + index, `Prova extra ${index}`, "2030-01-01"),
  );
  await db.batch([
    ...fillers,
    insert.bind("remota", 1990, "Caderno remoto", "2000-01-01"),
  ]);

  await enterTeam(page, site);
  await page.goto(`${site.origin}/admin/questoes/${question}`);
  const booklet = page.getByRole("combobox", { name: "Prova vinculada" });
  await expect(booklet).toHaveValue(/^Caderno de aferição/);

  const searched = page.waitForResponse(
    (response) =>
      response.url().includes("/api/admin/exams?") &&
      new URL(response.url()).searchParams.get("search") === "remoto",
  );
  await booklet.fill("remoto");
  expect((await searched).ok()).toBe(true);
  const list = page.getByRole("listbox");
  const option = list.getByRole("option", { name: /Caderno remoto/ });
  await expect(option).toContainText("BL 1990");
  await expect(list).not.toContainText("remota");

  await booklet.press("ArrowDown");
  await booklet.press("Enter");
  await expect(booklet).toHaveValue("Caderno remoto (BL 1990)");
  await expect(list).toBeHidden();
  await expect(page.locator('input[type="hidden"][name="examId"]')).toHaveValue(
    "remota",
  );
  await expect(page.getByText("Identificador")).toHaveCount(0);
  await expect(page.locator("datalist")).toHaveCount(0);
});

test("a lista da prova vinculada se desenrola como os outros menus", async ({
  page,
  site,
}) => {
  await enterTeam(page, site);
  await page.goto(`${site.origin}/admin/questoes/${question}`);
  const booklet = page.getByRole("combobox", { name: "Prova vinculada" });
  const panel = page.locator(".editor-relation-list");
  await expect(booklet).toHaveValue(/^Caderno de aferição/);

  const closed = await panel.evaluate((node) => getComputedStyle(node).clipPath);
  await booklet.fill("Caderno");
  await expect(page.getByRole("listbox")).toBeVisible();
  const properties = await panel.evaluate(
    (node) => getComputedStyle(node).transitionProperty,
  );

  expect(closed).toMatch(/^inset\(.*100%/);
  expect(properties).toContain("clip-path");
  await expect
    .poll(() => panel.evaluate((node) => getComputedStyle(node).clipPath))
    .toMatch(/^inset\(-\d+px\)$/);
});
