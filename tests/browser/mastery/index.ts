import type { Locator } from "@playwright/test";

export async function attempt(panel: Locator, choices: number[]) {
  for (const [index, choice] of choices.entries()) {
    await panel.getByRole("radio").nth(choice).check();
    const action = index === 2 ? "Corrigir respostas" : "Próxima questão";
    await panel.getByRole("button", { name: action }).click();
  }
}
