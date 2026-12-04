import type { Page } from "@playwright/test";

import { lesson } from "../study";

export async function openExamples(page: Page) {
  await page.goto(lesson);
  const modes = page.getByRole("navigation", { name: "Partes da aula" });

  await modes.getByRole("link", { name: "Exemplos resolvidos" }).click();
}
