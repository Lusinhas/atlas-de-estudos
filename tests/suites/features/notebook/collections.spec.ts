import { expect, test } from "@playwright/test";
import { question } from "~/platform/fixtures";

test("o caderno conserva uma anotação e permite encontrá-la e removê-la", async ({
  page,
  context,
  baseURL,
}) => {
  const hydration = Promise.withResolvers<void>();
  await page.route("**/app.js", async (route) => {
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

test("o cofre exige confirmação e permite concluir uma exclusão interrompida", async ({
  page,
}) => {
  const response = await page.goto("/sincronizar");
  const html = await response?.text();
  expect(html).toBeTruthy();
  const methods = await page.evaluate((source) => {
    const document = new DOMParser().parseFromString(source ?? "", "text/html");
    return Array.from(
      document.querySelectorAll<HTMLFormElement>("main form"),
      (form) => [form.querySelector("h3")?.textContent, form.method],
    );
  }, html);
  expect(methods).toEqual([
    ["Este é meu primeiro aparelho", "post"],
    ["Já tenho uma frase", "post"],
  ]);
  const phrase = page.getByRole("textbox", { name: "Frase de sincronização" });
  await phrase.fill("frase incompleta");
  await page.getByRole("button", { name: "Conectar com a frase" }).click();
  await expect(phrase).toHaveAttribute("aria-invalid", "true");
  await expect(phrase).toHaveAccessibleDescription(/frase de sincronização/i);
  await expect(page.locator(".toast-card")).toHaveCount(0);
  await phrase.fill("");
  await expect(phrase).not.toHaveAttribute("aria-invalid", "true");
  const create = page.getByRole("button", { name: "Criar cofre de sincronização" });
  await page.route(
    (url) => url.pathname === "/api/vaults",
    (route) => route.abort("connectionfailed"),
    { times: 1 },
  );
  await create.click();
  const failed = page.locator('.toast-card[data-tone="error"]');
  await expect(failed).toBeVisible();
  await failed.getByRole("button", { name: "Fechar aviso" }).click();
  await expect(failed).toHaveCount(0);
  await create.click();

  await expect(
    page.getByRole("heading", { name: "Aparelhos conectados" }),
  ).toBeVisible();
  await expect(page.getByRole("button", { name: "Sincronizar agora" })).toBeVisible();

  await page.getByText("Gerenciar vínculo e cofre", { exact: true }).click();

  const erase = page.getByRole("button", { name: "Excluir cofre remoto", exact: true });
  await erase.click();

  const confirmation = page.getByRole("alertdialog", {
    name: "Excluir o cofre deste caderno?",
  });

  await expect(confirmation.getByRole("button", { name: "Cancelar" })).toBeFocused();
  await page.keyboard.press("Escape");

  await expect(confirmation).toHaveCount(0);
  await expect(erase).toBeFocused();

  let dropReply = true;
  await page.route("**/api/vaults/me?*", async (route) => {
    if (dropReply && route.request().method() === "DELETE") {
      dropReply = false;
      const response = await route.fetch();
      expect(response.status()).toBe(200);
      await route.abort("connectionreset");
    } else {
      await route.continue();
    }
  });
  await erase.click();
  await confirmation.getByRole("button", { name: "Excluir cofre remoto" }).click();
  await expect(confirmation.getByRole("alert")).toBeVisible();
  await expect(page.locator('.toast-card[data-tone="error"]')).toHaveCount(0);

  const [retry] = await Promise.all([
    page.waitForResponse(
      (res) =>
        res.request().method() === "DELETE" &&
        new URL(res.url()).pathname === "/api/vaults/me",
    ),
    confirmation.getByRole("button", { name: "Excluir cofre remoto" }).click(),
  ]);
  expect(retry.status()).toBe(410);

  await expect(
    page.getByRole("heading", { name: "Conectar seu caderno" }),
  ).toBeVisible();
});
