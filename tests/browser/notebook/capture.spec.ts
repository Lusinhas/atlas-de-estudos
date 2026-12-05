import { expect, test } from "../../inputs/browser";
import { connectFirst } from "../devices";
import { lesson } from "../study";

test("uma anotação alterada em outra aba exige revisão antes de substituir", async ({
  context,
  page,
}) => {
  const other = await context.newPage();
  await page.goto(lesson);
  await other.goto(lesson);

  const field = other.getByLabel("Anotação sobre a aula");
  const save = other.getByRole("button", { name: "Salvar anotação" });
  await page.getByText("Minhas anotações", { exact: true }).click();
  await other.getByText("Minhas anotações", { exact: true }).click();
  await page.getByLabel("Anotação sobre a aula").fill("Texto salvo na primeira aba.");
  await field.fill("Rascunho da segunda aba.");
  await page.getByRole("button", { name: "Salvar anotação" }).click();
  await expect(page.getByText("Alterações salvas no caderno.")).toBeVisible();
  await save.click();

  await expect(
    other.getByText("Há outra versão no caderno.", { exact: false }),
  ).toBeVisible();
  await expect(field).toHaveValue("Rascunho da segunda aba.");
  await expect(save).toBeDisabled();
  await other.getByText("Consultar versão do caderno", { exact: true }).click();
  await expect(other.getByText("Texto salvo na primeira aba.")).toBeVisible();
  await other.getByRole("button", { name: "Manter meu texto para salvar" }).click();
  await save.click();

  await expect(other.getByText("Alterações salvas no caderno.")).toBeVisible();
  await other.reload();
  await other.getByText("Minhas anotações", { exact: true }).click();
  await expect(field).toHaveValue("Rascunho da segunda aba.");
});

test("novas anotações e redações permanecem no caderno de origem", async ({
  context,
  page,
}) => {
  const settings = await context.newPage();
  const essay = await context.newPage();
  await settings.emulateMedia({ reducedMotion: "reduce" });
  const original = await connectFirst(settings);
  await page.goto(lesson);
  await page.getByText("Minhas anotações", { exact: true }).click();
  const field = page.getByLabel("Anotação sobre a aula");
  const save = page.getByRole("button", { name: "Salvar anotação" });
  const text = "Rascunho iniciado no caderno anterior.";
  await field.fill(text);

  await essay.goto("/redacoes/211523d0-8587-47fc-ab9a-d312d4f69a0b");
  const essayField = essay.getByLabel("Texto da redação");
  const essaySave = essay.getByRole("button", { name: "Salvar rascunho" });
  const essayText = "A redação foi iniciada no primeiro caderno.";
  await essayField.fill(essayText);
  await expect(essaySave).toBeEnabled();

  await settings.bringToFront();
  await settings.getByText("Gerenciar vínculo e cofre", { exact: true }).click();
  const disconnect = "Desconectar este aparelho";
  await settings.getByRole("button", { name: disconnect }).click();
  const dialog = settings.getByRole("alertdialog", {
    name: "Desconectar este navegador?",
  });
  await expect(dialog).toBeVisible();
  await dialog.getByRole("button", { name: disconnect }).click();
  await expect(settings.getByText("Este é meu primeiro aparelho")).toBeVisible();
  const current = await connectFirst(settings);
  expect(current).not.toBe(original);

  await save.click();
  await expect(
    page.getByText("O caderno ativo mudou.", { exact: false }),
  ).toBeVisible();
  await expect(field).toHaveValue(text);
  await expect(
    page.getByRole("button", { name: "Manter meu texto para salvar" }),
  ).toHaveCount(0);

  await essaySave.click();
  await expect(
    essay.getByText("O caderno ativo mudou.", { exact: false }),
  ).toBeVisible();
  await expect(essayField).toHaveValue(essayText);
  await expect(
    essay.getByRole("button", { name: "Juntar os dois textos" }),
  ).toHaveCount(0);

  await settings.goto("/caderno");
  await expect(
    settings.getByRole("heading", { name: "Comece seu caderno" }),
  ).toBeVisible();
});
