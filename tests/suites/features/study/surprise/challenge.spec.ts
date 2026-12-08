import { expect } from "@playwright/test";
import { publishFollowingLesson, reading } from "~/features/study/support/lessons";
import { enrol } from "~/features/study/support/student";
import { advance, answer } from "~/features/study/support/surprise";
import { resolved } from "~/features/study/support/tokens";
import { test } from "~/platform/hosting/site";

test.beforeEach(async ({ page, site }) => {
  await publishFollowingLesson(site);
  await enrol(page, site);
  await page.addInitScript(() => {
    Math.random = () => 0;
  });
});

test("o treino surpresa mantém o foco e colore o retorno de cada questão", async ({
  page,
  site,
}) => {
  await page.goto(`${site.origin}${reading}`);
  await advance(page);
  const trail = page.getByRole("navigation", { name: "Caminho da página" });
  const current = trail.locator('[aria-current="page"]');
  await expect(trail.getByRole("link", { includeHidden: true })).toHaveText([
    "Início",
    "Biblioteca de aulas",
    "Matemática",
  ]);
  await expect(current).toHaveText("Treino surpresa");
  const first = page.getByRole("group", { name: "Questão 1" });
  await first.getByRole("radio", { name: /\b10\b/ }).focus();
  await page.keyboard.press("Space");
  await page.keyboard.press("ArrowDown");
  await expect(first.getByRole("radio", { name: /\b100\b/ })).toBeFocused();

  const tray = page.locator(".st-challenge .st-quiz-meter");
  await expect(tray).toContainText("1 de 3 respondidas");
  await answer(page, [100, 20, 300]);
  await expect(tray).toContainText("3 de 3 respondidas");
  await page.getByRole("button", { name: "Corrigir respostas" }).click();
  const outcome = page.getByRole("region", { name: "Resultado do treino" });
  await expect(outcome).toContainText("1 de 3 acertos");
  await expect(outcome).toContainText("São precisos 2 acertos");
  await expect(outcome).toBeFocused();
  const danger = await resolved(page, "background-color", "var(--danger-surface)");
  const success = await resolved(page, "background-color", "var(--success-surface)");
  const chosen = first.locator("label").filter({ has: page.locator(":checked") });
  await expect(chosen).toHaveAttribute("data-grade", "false");
  await expect(chosen).toHaveCSS("background-color", danger);
  await expect(first.getByRole("status")).toHaveCSS("background-color", danger);
  await expect(
    page.getByRole("group", { name: "Questão 2" }).getByRole("status"),
  ).toHaveCSS("background-color", success);

  await answer(page, [10, 20, 30]);
  await expect(first.getByRole("status")).toHaveCount(0);
  await page.getByRole("button", { name: "Corrigir respostas" }).click();
  await expect(
    page.getByRole("heading", { level: 1, name: "Pausa após o treino surpresa" }),
  ).toBeVisible();
  await expect(current).toHaveText("Pausa após o treino surpresa");
});
