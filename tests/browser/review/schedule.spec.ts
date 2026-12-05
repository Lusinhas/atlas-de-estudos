import { expect, test } from "@playwright/test";
import { legacyRecord } from "../notebook/fixture";

test("agenda três tarefas inéditas do assunto e preserva o plano", async ({ page }) => {
  await page.route("**/api/reviews**", async (route) => {
    const question = new URL(route.request().url()).searchParams.get("questionId");
    const ids = question
      ? ["origem"]
      : ["origem", "ja-respondida", "nova-a", "nova-b", "nova-c"];
    const questions = ids.map((id, index) => ({
      id,
      number: index + 1,
      year: 2025,
      board: "Enem",
    }));

    await route.fulfill({
      json: { items: [{ skill: "fracoes", title: "Frações", questions }] },
    });
  });

  await page.goto("/caderno");
  await expect(page.getByRole("heading", { name: "Comece seu caderno" })).toBeVisible();
  await legacyRecord(page, "setting", "question-error:origem", {
    id: "origem",
    title: "Divisão de frações",
    href: "/questoes/origem",
    reason: "conceito",
  });
  await legacyRecord(page, "answer", "ja-respondida", {
    title: "Questão já resolvida",
    choice: "A",
    answeredAt: new Date().toISOString(),
  });
  await page.getByRole("link", { name: "Caderno de erros" }).click();
  await page.getByRole("button", { name: "Agendar revisão espaçada" }).click();
  await expect(page.getByText("Revisão agendada.", { exact: false })).toBeVisible();
  await page.getByRole("main").getByRole("link", { name: "Meu caderno" }).click();
  await page.getByRole("link", { name: "Revisão espaçada" }).click();
  await expect(page.getByRole("heading", { name: "Divisão de frações" })).toBeVisible();
  const tasks = page.locator(".atlas-review-step");
  await expect(tasks).toHaveCount(3);
  await expect(tasks.first()).toContainText("Questão 3");
  await expect(tasks.last()).toContainText("Questão 5");
  await page.reload();
  await expect(tasks).toHaveCount(3);
});
