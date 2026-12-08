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

    const clear = page.locator('[data-filter-bar="caderno"] .filters-clear');
    await expect(clear).toHaveAttribute("data-clear", "empty");
    await page.emulateMedia({ reducedMotion: "no-preference" });
    await review(page);
    await expect(page).toHaveURL(/[?&]colecao=review/u);
    await expect(
      page.getByText("Nenhum registro corresponde à seleção."),
    ).toBeVisible();

    const search = page.getByRole("searchbox", { name: "Pesquisar" });
    await page.goto(`${site.origin}/caderno?colecao=review`);
    await expect(clear).toHaveAttribute("data-clear", "active");
    const origin = await reset(page);
    await expect(clear).toHaveAttribute("data-clear", "empty");
    await expect(page).toHaveURL(/\/caderno$/u);
    await expect(origin === "bar" ? search : sheet(page)).toBeFocused();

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
  const menu = page.getByRole("button", { name: "Coleção" });

  if (await menu.isVisible()) {
    await menu.click();
    await page.getByRole("link", { name: /^Fila de revisão/u }).click();
    return;
  }

  await page.getByRole("button", { name: "Filtros" }).click();
  await page.getByRole("radio", { name: /^Fila de revisão/u }).check();
  await page.getByRole("button", { name: "Aplicar" }).click();
}

async function reset(page: Page) {
  const clear = page.locator('[data-filter-bar="caderno"] .filters-clear');

  if (await clear.isVisible()) {
    await expect(clear).toHaveAccessibleName("Limpar filtros");
    await expect(clear).toHaveCSS("animation-name", "filters-enter");
    await clear.click();
    return "bar";
  }

  await page.getByRole("link", { name: /^Remover filtro Coleção/u }).click();
  return "chip";
}

function sheet(page: Page) {
  return page.getByRole("button", { name: /^Filtros/u });
}
