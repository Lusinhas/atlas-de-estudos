import { expect, test } from "@playwright/test";
import { question } from "~/platform/fixtures";

test("o caderno conserva uma anotação e permite encontrá-la e removê-la", async ({
  page,
  context,
  baseURL,
}) => {
  const hydration = Promise.withResolvers<void>();
  await page.route("**/modules/app-*.js", async (route) => {
    await hydration.promise;
    await route.continue();
  });
  await page.goto(`/questoes/${question}`, { waitUntil: "commit" });

  const entry = page.getByRole("textbox", { name: "Anotação sobre a questão" });

  await expect(entry).toHaveJSProperty("readOnly", true);
  hydration.resolve();

  await entry.fill("Conferir a escala.");
  await page.getByRole("button", { name: "Salvar anotação" }).click();

  await expect(page.locator(".toast-card")).toContainText("Anotação salva.");
  await page.close();

  const reopened = await context.newPage();
  await reopened.goto(new URL("/caderno", baseURL).href);

  const note = reopened.getByRole("article").filter({ hasText: "Conferir a escala." });

  await expect(note.getByRole("link", { name: "Abrir conteúdo" })).toHaveAttribute(
    "href",
    `/questoes/${question}`,
  );
  const clear = reopened.getByRole("button", { name: "Limpar filtros" });
  await expect(clear).toHaveCount(0);
  await reopened.emulateMedia({ reducedMotion: "no-preference" });
  await reopened.getByRole("combobox", { name: "Coleção" }).selectOption("review");
  await expect(clear).toHaveCSS("animation-name", "filters-enter");

  await expect(
    reopened.getByText("Nenhum registro corresponde à seleção."),
  ).toBeVisible();
  await clear.click();
  await expect(clear).toHaveCount(0);
  await expect(reopened.getByRole("combobox", { name: "Coleção" })).toBeFocused();
  await reopened.getByRole("searchbox", { name: "Procurar no caderno" }).fill("ESCALA");
  await note.getByRole("button", { name: "Remover registro" }).click();

  const confirmation = reopened.getByRole("alertdialog");
  await confirmation.getByRole("button", { name: "Cancelar" }).click();

  await expect(note).toBeVisible();
  await note.getByRole("button", { name: "Remover registro" }).click();
  await confirmation.getByRole("button", { name: "Remover registro" }).click();

  await expect(
    reopened.getByRole("heading", { name: "Comece seu caderno" }),
  ).toBeVisible();
  await expect(reopened.getByRole("heading", { name: "Seus registros" })).toBeFocused();
});
