import { expect, test } from "../../inputs/browser";

test("limpar filtros acompanha a edição do formulário antes da busca", async ({
  page,
}) => {
  await page.goto("/questoes");
  const submit = page.getByRole("button", { name: "Buscar questões" });
  const form = page.locator("form").filter({ has: submit });
  const text = form.getByRole("searchbox");
  const clear = form.getByText("Limpar filtros", { exact: true });

  await expect(clear).toBeHidden();
  await text.fill("mapa");
  await expect(clear).toBeVisible();
  await clear.click();
  await expect(text).toHaveValue("");
  await expect(clear).toBeHidden();

  await page.goto("/questoes?instituicoes=unesp");
  const institution = form.getByLabel("Instituição", { exact: true });
  await expect(institution).toHaveValue("unesp");
  await text.fill("escala");
  await institution.selectOption("");
  await expect(clear).toBeVisible();
  await text.fill("");
  await expect(clear).toBeHidden();
  await expect(page).toHaveURL(/instituicoes=unesp/);

  await submit.click();
  await expect(page).toHaveURL((url) => !url.searchParams.get("instituicoes"));
  await expect(clear).toBeHidden();
  await page.goBack();
  await expect(institution).toHaveValue("unesp");
  await expect(clear).toBeVisible();
});
