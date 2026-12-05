import { expect, test } from "../../inputs/browser";
import { openExamples } from "./index";

test("o sorteio usa adaptações e mantém o acesso ao enunciado original", async ({
  page,
}) => {
  await openExamples(page);
  const panel = page.locator(".adaptedCase");
  const shuffle = panel.getByRole("button", { name: "Sortear outro exemplo" });
  const prompt = panel.getByText(/^Qual a extensão da (ponte|trilha)\?$/);
  await expect(prompt).toBeVisible();
  const first = (await prompt.textContent())?.trim() ?? "";

  const answer = panel.getByText(/^A (ponte mede dois|trilha mede três) metros\.$/);
  await expect(answer).toBeHidden();
  await panel.locator(".exampleSolution summary").click();
  await expect(answer).toBeVisible();
  await shuffle.focus();
  await shuffle.press("Enter");

  await expect(prompt).not.toHaveText(first);
  await expect(shuffle).toBeFocused();
  await expect(answer).toBeHidden();
  const originalText = "Qual medida expressa distância?";
  await expect(panel.getByText(originalText, { exact: true })).toHaveCount(0);

  await shuffle.click();
  await expect(prompt).toHaveText(first);
  const original = panel.locator('a[href^="/questoes/"]').first();
  await original.click();
  await expect(page.getByText(originalText, { exact: true }).first()).toBeVisible();
  await expect(page.getByText(first, { exact: true })).toHaveCount(0);
});
