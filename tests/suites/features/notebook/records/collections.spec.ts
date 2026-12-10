import { expect, type Page, test } from "@playwright/test";
import { notebookSite } from "~/features/notebook/account/site";
import { admit, student } from "~/platform/accounts";
import { question } from "~/platform/fixtures";

test.describe.configure({ timeout: 90_000 });

test("o caderno conserva uma anotação e permite encontrá-la", async ({
  page,
  context,
}, { project }) => {
  const site = await notebookSite();
  const phone = project.name === "celular";

  try {
    const { token } = await student(site);
    await admit(context, site, token);
    await page.goto(`${site.origin}/questoes/${question}`);
    await page
      .getByRole("textbox", { name: "Anotação sobre a questão" })
      .fill("Conferir a escala.");
    await page.getByRole("button", { name: "Salvar anotação" }).click();
    await expect(page.locator(".toast-card")).toContainText("Anotação salva.");

    await page.goto(`${site.origin}/caderno`);
    const note = page.getByRole("article").filter({ hasText: "Conferir a escala." });
    await expect(note.getByRole("link", { name: /^Abrir conteúdo/u })).toHaveAttribute(
      "href",
      `/questoes/${question}`,
    );

    const clear = page.locator('[data-filter-bar="caderno"] .filters-clear');
    await expect(clear).toHaveAttribute("data-clear", "empty");
    await page.emulateMedia({ reducedMotion: "no-preference" });
    await review(page);
    await expect(page).toHaveURL(/[?&]colecao=review/u);
    await expect(
      page.getByText("Nenhum registro corresponde à seleção."),
    ).toBeVisible();
    await expect(clear).toHaveAttribute("data-clear", "repeated");

    const search = page.getByRole("searchbox", { name: "Pesquisar" });
    await page.goto(`${site.origin}/caderno?colecao=review`);
    await expect(clear).toHaveAttribute("data-clear", "repeated");
    await expect(clear).toBeHidden();
    await page.getByRole("link", { name: /^Remover filtro Coleção/u }).click();
    await expect(clear).toHaveAttribute("data-clear", "empty");
    await expect(page).toHaveURL(/\/caderno$/u);
    await expect(phone ? sheet(page) : collection(page)).toBeFocused();

    await search.fill("ESCALA");
    await expect(note.locator("mark")).toHaveText(["escala"]);
  } finally {
    await site.close();
  }
});

async function review(page: Page) {
  const menu = collection(page);

  if (await menu.isVisible()) {
    await menu.click();
    await page.getByRole("link", { name: /^Fila de revisão/u }).click();
    return;
  }

  await page.getByRole("button", { name: "Filtros" }).click();
  await page.getByRole("radio", { name: /^Fila de revisão/u }).check();
  await page.getByRole("button", { name: "Aplicar" }).click();
}

function collection(page: Page) {
  return page.getByRole("button", { name: "Coleção" });
}

function sheet(page: Page) {
  return page.getByRole("button", { name: /^Filtros/u });
}
