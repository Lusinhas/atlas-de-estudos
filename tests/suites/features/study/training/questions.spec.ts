import { expect, test } from "@playwright/test";
import { enrol } from "~/features/study/support/student";
import { exam, question } from "~/platform/fixtures";
import { closeBrowser, fixture } from "~/platform/hosting";

type Site = Awaited<ReturnType<typeof fixture>>;
type Database = Awaited<ReturnType<Site["host"]["getD1Database"]>>;

const title = "Razão entre o número de candidatos e o número de vagas";

test("a questão do treino mantém o título legível e a conclusão reversível", async ({
  page,
}) => {
  const site = await fixture();

  try {
    const db = await site.host.getD1Database("DB", "atlas-backend");
    await db.batch([
      db.prepare("UPDATE institutions SET short_name = 'Unesp' WHERE id = 'banca'"),
      db.prepare("UPDATE exams SET year = 2025 WHERE id = ?").bind(exam),
      db.prepare("UPDATE questions SET number = 83 WHERE id = ?").bind(question),
      trainingQuestion(db),
    ]);
    await enrol(page, site);
    await page.goto(new URL("/treinos/matematica", site.origin).href);

    const name = page.getByText(title, { exact: true });
    const row = page.getByRole("listitem").filter({ has: name });
    const solve = row.getByRole("link", { name: title });
    const complete = row.getByRole("checkbox", { name: /^Concluir: Resolver/ });
    await expect(row.locator(".meta > span")).toHaveText([
      "Questão",
      "Unesp 2025",
      "nº 83",
    ]);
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
    await expect(complete).toBeChecked();
    await page.reload();
    await complete.click();
    await expect(complete).not.toBeChecked();
    await solve.focus();
    await solve.press("Enter");
    await expect(page).toHaveURL(new URL(`/questoes/${question}`, site.origin).href);
  } finally {
    await closeBrowser(page, site);
  }
});

test("a questão concluída no treino aparece como Questão respondida no caderno", async ({
  page,
}) => {
  const site = await fixture();

  try {
    const db = await site.host.getD1Database("DB", "atlas-backend");
    await trainingQuestion(db).run();
    await enrol(page, site);
    await page.goto(new URL("/treinos/matematica", site.origin).href);

    const row = page
      .getByRole("listitem")
      .filter({ has: page.getByText(title, { exact: true }) });
    await row.getByRole("checkbox", { name: /^Concluir: Resolver/ }).check();
    await expect(row).toHaveAttribute("data-done", "true");

    await page.goto(new URL("/caderno", site.origin).href);
    const record = page
      .getByRole("region", { name: "Seus registros" })
      .getByRole("article")
      .filter({ has: page.getByRole("heading", { name: title }) });

    await expect(record.locator(".nb-kind")).toHaveText("Questão respondida");
    await expect(
      record.getByRole("link", { name: `Abrir conteúdo: ${title}` }),
    ).toHaveAttribute("href", "/treinos/matematica");
  } finally {
    await closeBrowser(page, site);
  }
});

function trainingQuestion(db: Database) {
  return db
    .prepare(`
      INSERT INTO training_items (
          id, stage_id, kind, question_id, position, note, created_at
      ) VALUES ('questao', 'medicao', 'question', ?, 10, ?, CURRENT_TIMESTAMP)
    `)
    .bind(question, title);
}
