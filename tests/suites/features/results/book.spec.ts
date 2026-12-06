import { expect, test } from "@playwright/test";
import { exam, question } from "~/platform/fixtures";
import { closeBrowser, fixture } from "~/platform/hosting";

test("pagina as questões de um caderno sem perder o foco nem o contexto", async ({
  page,
}) => {
  const site = await fixture();
  try {
    const db = await site.host.getD1Database("DB", "atlas-backend");
    const duplicate = db.prepare(`INSERT INTO questions (
      id, exam_id, number, subject_id, statement, statement_text, answer, metadata, created_at
    ) SELECT ?1, exam_id, ?2, subject_id, statement, statement_text, answer, metadata, created_at
      FROM questions WHERE id=?3`);
    await db.batch(
      Array.from({ length: 30 }, (_, i) =>
        duplicate.bind(crypto.randomUUID(), i + 2, question),
      ),
    );

    const url = new URL(`/provas/banca-local/2026?caderno=${exam}`, site.origin);
    await page.goto(url.href);
    const results = page.locator("[data-catalog-results]");
    const rows = results.getByRole("listitem");
    await expect(rows).toHaveCount(30);
    const second = results.getByRole("link", { name: "Página 2 de 2" });
    await second.focus();
    await second.press("Enter");
    await expect(rows).toHaveCount(1);
    await expect(results).toBeFocused();
    await expect(rows.first().getByRole("link")).toHaveAttribute(
      "href",
      new RegExp(`caderno=${exam}$`),
    );
    await page.goBack();
    await expect(rows).toHaveCount(30);
  } finally {
    await closeBrowser(page, site);
  }
});
