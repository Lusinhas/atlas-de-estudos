import { expect } from "@playwright/test";
import { enterTeam } from "~/features/entry/team/session";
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
  const option = page.locator('datalist option[label="remota"]');
  await expect(option).toHaveCount(1);

  await booklet.fill((await option.getAttribute("value")) ?? "");
  await expect(page.getByText("Identificador: remota")).toBeVisible();
});
