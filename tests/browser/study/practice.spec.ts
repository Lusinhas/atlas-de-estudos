import { expect, test } from "../../inputs/browser";

import { notebook } from "./index";

test("ao acertar, o cartão da questão cresce até acomodar o resultado", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/questoes/14028d21-9d06-45ae-8711-70e37034b9c5");
  await page.getByRole("radio", { name: /Quilômetro/ }).check();
  await page.evaluate(() => document.fonts.ready);
  const card = page.locator(".exercisePaper");
  const sample = await card.evaluateHandle((panel) => {
    const heights = [panel.getBoundingClientRect().height];
    const observer = new ResizeObserver(() => {
      heights.push(panel.getBoundingClientRect().height);
    });
    observer.observe(panel);

    return { heights, observer };
  });

  await card.getByRole("button", { name: "Registrar resposta" }).click();
  await expect(card.locator(".gradeReport")).toHaveAttribute("data-outcome", "correct");
  await card.evaluate(async (panel) => {
    await new Promise(requestAnimationFrame);
    const animations = panel.getAnimations({ subtree: true });
    await Promise.allSettled(animations.map((animation) => animation.finished));
    await new Promise(requestAnimationFrame);
  });
  const heights = await sample.evaluate(({ heights, observer }) => {
    observer.disconnect();

    return heights;
  });
  await sample.dispose();
  const first = heights[0] ?? 0;
  const last = heights.at(-1) ?? 0;

  expect(last).toBeGreaterThan(first + 4);
  expect(
    heights.filter((height) => height > first + 1 && height < last - 1).length,
  ).toBeGreaterThan(1);
});

test("da prova à fila de revisão, o aluno corrige sua resposta", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/provas");
  await page.getByRole("link", { name: /Prova de cartografia/ }).click();
  await page.getByRole("link", { name: /Questão 1/ }).click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Questão 1");
  const trail = page.getByRole("navigation", { name: "Caminho da página" });
  await expect(trail).toHaveText("Início/Banco de questões");

  const review = page.getByRole("checkbox", { name: "Revisar depois" });
  const marked = page.locator(".choice[data-verdict]");
  const report = page.locator(".gradeReport");
  await page.getByRole("radio", { name: /Quilograma/ }).check();
  await expect(marked).toHaveCount(0);
  await review.check();
  await page.getByRole("button", { name: "Registrar resposta" }).click();
  await expect(report).toHaveAttribute("data-outcome", "incorrect");
  await expect(report).not.toHaveCSS("animation-name", "none");
  await expect(marked).toHaveCount(2);
  await expect(report).toContainText("B");
  const solution = page.getByRole("region", { name: "Resolução do Atlas" });
  const toggle = solution.locator("summary");
  await expect(toggle).toHaveAccessibleName("Conferir resolução");
  await toggle.click();
  await expect(toggle).toHaveAccessibleName("Recolher resolução");
  await expect(page.getByLabel("Resolução", { exact: true })).toContainText(
    "O quilômetro mede comprimentos.",
  );

  await notebook(page);
  await page
    .getByRole("combobox", { name: "Coleção", exact: true })
    .selectOption({ label: "Fila de revisão" });
  await page.getByRole("link", { name: "Abrir conteúdo" }).click();
  await expect(page.getByRole("radio", { name: /Quilograma/ })).toBeChecked();
  await expect(marked).toHaveCount(2);
  await expect(report).toHaveCSS("animation-name", "none");
  await page.getByRole("radio", { name: /Quilômetro/ }).check();
  await expect(marked).toHaveCount(0);
  await review.uncheck();
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.getByRole("button", { name: "Atualizar resposta" }).click();
  await expect(report).toHaveAttribute("data-outcome", "correct");
  await expect(report).toHaveCSS("animation-name", "none");
  await expect(marked).toHaveCount(1);

  await notebook(page);
  await page
    .getByRole("combobox", { name: "Coleção", exact: true })
    .selectOption({ label: "Respostas" });
  await expect(page.getByText("Alternativa B", { exact: true })).toBeVisible();
  await page
    .getByRole("combobox", { name: "Coleção", exact: true })
    .selectOption({ label: "Fila de revisão" });
  await expect(page.getByText("Nenhum registro corresponde à seleção.")).toBeVisible();
});
