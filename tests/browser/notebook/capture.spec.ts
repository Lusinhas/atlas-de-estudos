import { expect, test } from "../../inputs/browser";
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
