import { expect, test } from "../../inputs/browser";

test("o filtro de instituição e ano conduz à proposta da edição escolhida", async ({
  page,
}) => {
  await page.goto("/redacoes");
  const institution = page.getByRole("combobox", { name: "Instituição", exact: true });
  const year = page.getByLabel("Ano", { exact: true });
  const submit = page.getByRole("button", { name: "Buscar propostas" });
  const proposal = page.getByRole("link", { name: /Mapas da memória/ });

  await institution.selectOption({ label: "Unesp" });
  await year.fill("2021");
  await submit.click();
  await expect(page).toHaveURL(
    (url) =>
      url.searchParams.get("instituicoes") === "unesp" &&
      url.searchParams.get("anos") === "2021",
  );
  await expect(proposal).toHaveCount(0);

  await year.fill("2020");
  await submit.click();
  await expect(proposal).toBeVisible();
  await proposal.click();
  await expect(
    page.getByRole("heading", { name: "Mapas da memória", level: 1 }),
  ).toBeVisible();
  await expect(page.getByText("Unesp · 2020", { exact: true })).toBeVisible();

  await page.goBack();
  await expect(institution).toHaveValue("unesp");
  await expect(year).toHaveValue("2020");
});
