import { expect, test } from "@playwright/test";

import { questionId } from "../study/fixture";
import { questionNote, writeNote } from "./fixture";

test("não substitui a anotação se outra aba escrever durante o rascunho", async ({
  context,
  page,
}) => {
  const path = `/questoes/${questionId(1)}`;
  await page.goto(path);
  await writeNote(page, "Versão original.");
  await questionNote(page).fill("Rascunho na primeira aba.");

  const second = await context.newPage();

  try {
    await second.goto(path);
    await expect(questionNote(second)).toHaveValue("Versão original.");
    await writeNote(second, "Versão da segunda aba.");
    await expect(questionNote(page)).toHaveValue("Rascunho na primeira aba.");
    await page.getByRole("button", { name: "Salvar anotação" }).click();
    await expect(page.getByText(/outra aba|seu texto continua/i)).toBeVisible();
    await expect(questionNote(page)).toHaveValue("Rascunho na primeira aba.");
    await second.reload();
    await expect(questionNote(second)).toHaveValue("Versão da segunda aba.");
  } finally {
    await second.close();
  }
});
