import { expect, type Page, test } from "@playwright/test";
import { enter, notebookSite, student } from "~/features/notebook/account/site";
import { question } from "~/platform/fixtures";

test.describe.configure({ timeout: 90_000 });

test("o caderno conserva uma anotação e permite encontrá-la e removê-la", async ({
  page,
  context,
}) => {
  const site = await notebookSite();

  try {
    const { token } = await student(site);
    await enter(context, site, token);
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

    const clear = page.getByRole("button", { name: "Limpar filtros" });
    await expect(clear).toHaveCount(0);
    await page.emulateMedia({ reducedMotion: "no-preference" });
    await review(page);
    await expect(clear).toHaveCSS("animation-name", "filters-enter");
    await expect(
      page.getByText("Nenhum registro corresponde à seleção."),
    ).toBeVisible();

    const search = page.getByRole("searchbox", { name: "Buscar no caderno" });
    await clear.click();
    await expect(clear).toHaveCount(0);
    await expect(search).toBeFocused();

    await search.fill("ESCALA");
    await expect(note.locator("mark")).toHaveText(["escala"]);
    await note.getByRole("button", { name: "Remover registro" }).click();

    const confirmation = page.getByRole("alertdialog");
    await confirmation.getByRole("button", { name: "Cancelar" }).click();
    await expect(note).toBeVisible();
    await note.getByRole("button", { name: "Remover registro" }).click();
    await confirmation.getByRole("button", { name: "Remover registro" }).click();

    await expect(
      page.getByRole("heading", { name: "Comece seu caderno" }),
    ).toBeVisible();
    await expect(page.getByRole("heading", { name: "Seus registros" })).toBeFocused();
  } finally {
    await site.close();
  }
});

async function review(page: Page) {
  const select = page.getByRole("combobox", { name: "Coleção" });

  if (await select.isVisible()) {
    await select.selectOption("review");
    return;
  }

  await page.getByRole("button", { name: "Filtros" }).click();

  const sheet = page.locator("#nb-filtros");
  await sheet.getByRole("radio", { name: "Fila de revisão" }).check();
  await sheet.getByRole("button", { name: "Mostrar 0 registros" }).click();
  await expect(sheet).toBeHidden();
}
