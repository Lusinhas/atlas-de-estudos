import { expect, test } from "@playwright/test";
import { enrol } from "~/features/study/support/student";
import { exam, question } from "~/platform/fixtures";
import { closeBrowser, fixture } from "~/platform/hosting";

test("a questão do treino mantém o título legível e a conclusão reversível", async ({
  page,
}) => {
  const site = await fixture();
  const title = "Razão entre o número de candidatos e o número de vagas";

  try {
    const db = await site.host.getD1Database("DB", "atlas-backend");
    await db.batch([
      db.prepare("UPDATE institutions SET short_name = 'Unesp' WHERE id = 'banca'"),
      db.prepare("UPDATE exams SET year = 2025 WHERE id = ?").bind(exam),
      db.prepare("UPDATE questions SET number = 83 WHERE id = ?").bind(question),
      db
        .prepare(`
          INSERT INTO training_items (
              id, stage_id, kind, question_id, position, note, created_at
          ) VALUES ('questao', 'medicao', 'question', ?, 10, ?, CURRENT_TIMESTAMP)
        `)
        .bind(question, title),
    ]);
    await enrol(page, site);
    await page.goto(new URL("/treinos/matematica", site.origin).href);

    const name = page.getByText(title, { exact: true });
    const row = page.getByRole("listitem").filter({ has: name });
    const solve = row.getByRole("link", { name: "Resolver" });
    const complete = row.getByRole("button", { name: /^Concluir:/ });
    await expect(row.getByText("Unesp 2025 · Questão 83")).toBeVisible();
    await expect(name).toBeVisible();
    expect(
      await name.evaluate(
        (node) =>
          node.scrollWidth <= node.clientWidth &&
          node.scrollHeight <= node.clientHeight,
      ),
    ).toBe(true);

    await complete.focus();
    await page.keyboard.press("Tab");
    await expect(solve).toBeFocused();
    await page.keyboard.press("Shift+Tab");
    await expect(complete).toBeFocused();
    await complete.press("Space");
    const completed = row.getByRole("button", { name: /^Concluída:/ });
    await expect(completed).toHaveAttribute("aria-pressed", "true");
    await page.reload();
    await completed.click();
    await expect(complete).toHaveAttribute("aria-pressed", "false");
    await solve.focus();
    await solve.press("Enter");
    await expect(page).toHaveURL(new URL(`/questoes/${question}`, site.origin).href);
  } finally {
    await closeBrowser(page, site);
  }
});
