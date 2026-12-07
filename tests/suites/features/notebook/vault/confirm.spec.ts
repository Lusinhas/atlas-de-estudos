import { expect, test } from "@playwright/test";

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

  const unlinked = page.getByRole("heading", { name: "Conectar seu caderno" });
  await expect(unlinked).toBeVisible();
  await expect(unlinked).toBeFocused();
});
