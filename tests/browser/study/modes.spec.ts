import { expect, test } from "../../inputs/browser";

import { lesson } from "./index";

test("o leitor alterna partes e revela a solução", async ({ page }) => {
  await page.goto(lesson);
  const modes = page.getByRole("navigation", { name: "Partes da aula" });
  const article = page.getByRole("article");
  const sources = article.locator("summary").filter({ hasText: "Fontes da aula" });
  const guide = article.getByRole("link", { name: /Guia de escalas/ });
  await expect(guide).toBeHidden();
  await sources.click();
  await expect(guide).toBeVisible();
  await expect(guide).toHaveAttribute("href", "https://example.org/escalas");
  await sources.focus();
  await sources.press("Space");
  await expect(guide).toBeHidden();
  await expect(sources).toBeFocused();

  await modes.getByRole("link", { name: "Exemplos resolvidos" }).click();
  await expect(article).toContainText("Cada centímetro representa um metro.");
  await modes.getByRole("link", { name: "Exercícios" }).click();
  await expect(article).toContainText("Quanto valem dois centímetros?");
  const answer = article.getByText("Dois metros.", { exact: true });
  await expect(answer).toBeHidden();
  const reasoning = article
    .locator("summary")
    .filter({ hasText: /Conferir o raciocínio|Recolher resposta/ });
  await reasoning.focus();
  await page.keyboard.press("Enter");
  await expect(answer).toBeVisible();
  await expect(reasoning).toHaveAccessibleName("Recolher resposta");
  await reasoning.click();
  await expect(answer).toBeHidden();
  await expect(reasoning).toHaveAccessibleName("Conferir o raciocínio");
});

test("a lista de fontes revela a altura e permite inverter a abertura", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto(lesson);
  const larger = page.getByRole("button", { name: "Texto amplo" });
  await larger.click();
  await expect(larger).toHaveAttribute("aria-pressed", "true");

  const sources = page.locator("summary").filter({ hasText: "Fontes da aula" });
  await expect(sources).toHaveAccessibleName("Fontes da aula");
  const heights = await sources.evaluate((summary) => {
    const body = summary.nextElementSibling;

    if (!(summary instanceof HTMLElement) || !(body instanceof HTMLElement)) {
      throw new Error("O painel de fontes está ausente.");
    }

    summary.click();
    const [opening] = body.getAnimations();

    if (!opening?.effect) {
      throw new Error("A lista abriu sem transição.");
    }

    opening.pause();
    opening.currentTime = Number(opening.effect.getTiming().duration) / 2;
    const partial = body.getBoundingClientRect().height;
    const full = body.scrollHeight;
    summary.click();

    return { partial, full, reversing: body.getAnimations().length > 0 };
  });
  expect(heights.partial).toBeGreaterThan(0);
  expect(heights.partial).toBeLessThan(heights.full);
  expect(heights.reversing).toBe(true);
  await expect(sources.locator("..")).not.toHaveAttribute("open", "");

  await page.emulateMedia({ reducedMotion: "reduce" });
  await sources.click();
  await expect(sources.locator("..")).toHaveAttribute("open", "");
  const animations = await sources.evaluate(
    (summary) => summary.nextElementSibling?.getAnimations().length,
  );
  expect(animations).toBe(0);
});
