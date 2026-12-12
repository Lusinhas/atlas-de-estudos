import { expect, type Locator, type Page, test } from "@playwright/test";
import { routes } from "~/features/rendering/routes/routes";
import { finished, hydrated } from "~/platform/browser";

test("a verificação explica o início e abre uma folha por questão", async ({
  page,
}) => {
  await page.goto(routes.exercicios);
  const quiz = page.getByRole("region", { name: "Verificação da aula" });
  const intro = quiz.locator(".st-quiz-start");
  const facts = intro.locator("dl");
  const start = quiz.getByRole("button", { name: "Iniciar verificação" });
  const requirements = ["3 questões", "2 acertos", "Acesso à Aula rápida"];

  await expect(intro).toContainText("Escolha uma alternativa por questão");
  await expect(facts.locator("dt")).toHaveText(["Total:", "Mínimo:", "Ao passar:"]);
  await expect(facts.locator("dd")).toHaveText(requirements);
  await expect(facts).toHaveClass(/\bpr-facts\b/u);
  await expect(facts.locator("> div").first()).toHaveCSS(
    "background-color",
    "rgba(0, 0, 0, 0)",
  );

  const compact = await facts.evaluate((element) => {
    const rem = Number.parseFloat(getComputedStyle(document.documentElement).fontSize);

    return element.clientWidth < 29 * rem;
  });
  const [total, minimum, access] = await facts
    .locator("> div")
    .evaluateAll((cells) => cells.map((cell) => cell.getBoundingClientRect().top));

  expect(minimum).toBe(total);
  expect(access > total).toBe(compact);
  expect(await below(start, facts)).toBe(true);

  await hydrated(start);
  await start.click();
  const cards = quiz.locator(".question-sheet");
  await expect(cards).toHaveCount(3);
  await expect(quiz.getByText("0 de 3 respondidas")).toBeVisible();
  await expect(quiz.getByText("Faltam 3 questões.")).toBeVisible();

  await choose(page, 1, 10);
  await expect(quiz.getByText("1 de 3 respondidas")).toBeVisible();
  await expect(quiz.getByText("Faltam 2 questões.")).toBeVisible();
  await expect(
    page
      .getByRole("group", { name: "Questão 1 de 3" })
      .locator(".question-bubble")
      .first(),
  ).toHaveCSS("border-radius", "50%");
});

test("a correção mostra o estado no cabeçalho de cada folha e o resumo da nota", async ({
  page,
}) => {
  await page.goto(routes.exercicios);
  const quiz = page.getByRole("region", { name: "Verificação da aula" });
  const start = quiz.getByRole("button", { name: "Iniciar verificação" });
  await hydrated(start);
  await start.click();
  await choose(page, 1, 10);
  await choose(page, 2, 200);
  await choose(page, 3, 300);
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await quiz.getByRole("button", { name: "Corrigir respostas" }).click();

  const result = page.getByRole("region", { name: "Resultado da verificação" });
  await expect(result).toBeFocused();
  await finished(page);
  await expect(result).toBeInViewport({ ratio: 0.99 });
  await expect(result).toContainText("1 de 3 acertos");
  await expect(result.getByRole("link", { name: "Rever a teoria" })).toHaveAttribute(
    "href",
    routes.leitura,
  );
  const wrong = page.getByRole("group", { name: /^Questão 2 de 3/ });
  await expect(wrong.locator(".question-sheet-status")).toHaveText("Incorreta");
  await expect(wrong.locator('label[data-grade="false"] .question-pen')).toHaveCount(1);
  await expect(wrong.getByText("Gabarito")).toHaveCount(0);
  await expect(quiz.getByRole("button", { name: "Refazer verificação" })).toBeVisible();
  await expect(quiz.getByRole("button", { name: "Corrigir respostas" })).toHaveCount(0);
});

async function choose(page: Page, number: number, value: number) {
  const group = page.getByRole("group", { name: `Questão ${number} de 3` });

  await group.getByRole("radio", { name: new RegExp(`\\b${value}\\b`) }).check();
}

async function below(element: Locator, reference: Locator) {
  const [box, anchor] = await Promise.all([
    element.boundingBox(),
    reference.boundingBox(),
  ]);

  return !!box && !!anchor && box.y >= anchor.y + anchor.height - 1;
}
