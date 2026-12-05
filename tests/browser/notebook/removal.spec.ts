import { expect, test } from "../../inputs/browser";
import { lesson, saveNote } from "../study";
import { expectCancel, record } from "./index";

test("confirmar a remoção usa o diálogo do Atlas e preserva o cancelamento", async ({
  page,
}) => {
  const native: string[] = [];
  page.on("dialog", async (dialog) => {
    native.push(dialog.type());
    await dialog.dismiss();
  });

  const { remove, dialog } = await expectCancel(page);
  await remove.click();
  await dialog.getByRole("button", { name: /remover/i }).click();
  await expect(dialog).toBeHidden();
  await expect(remove).toHaveCount(0);
  await page.reload();
  await expect(page.getByRole("button", { name: "Remover registro" })).toHaveCount(0);
  expect(native).toEqual([]);
});

test("uma atualização da nota durante a confirmação preserva a revisão nova", async ({
  page,
  context,
}) => {
  const { remove, dialog } = await record(page);
  await remove.click();
  await expect(dialog).toBeVisible();

  const other = await context.newPage();
  await other.goto(lesson);
  const note = "Correção da escala registrada enquanto a confirmação estava aberta.";
  await saveNote(other, note);
  await other.close();
  await dialog.getByRole("button", { name: /remover/i }).click();
  await expect(dialog).toBeHidden();
  await page.reload();
  await expect(page.getByText(note)).toBeVisible();
  await expect(remove).toBeEnabled();
});
