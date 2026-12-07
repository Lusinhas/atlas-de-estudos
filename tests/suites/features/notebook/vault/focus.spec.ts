import { expect, test } from "@playwright/test";

test("a frase recusada leva o foco ao campo inválido", async ({ page }) => {
  await page.goto("/sincronizar");

  const phrase = page.getByRole("textbox", { name: "Frase de sincronização" });
  const connect = page.getByRole("button", { name: "Conectar com a frase" });

  await phrase.fill("frase incompleta");
  await connect.focus();
  await page.keyboard.press("Enter");

  await expect(phrase).toHaveAttribute("aria-invalid", "true");
  await expect(phrase).toBeFocused();
  await page.keyboard.press("Tab");
  await expect(connect).toBeFocused();
});

test("o cofre em criação mantém o foco no botão e depois foca o novo título", async ({
  page,
}) => {
  await page.goto("/sincronizar");

  const release = Promise.withResolvers<void>();
  let created = 0;
  await page.route(
    (url) => url.pathname === "/api/vaults",
    async (route) => {
      created += 1;
      await release.promise;
      await route.continue();
    },
  );

  const create = page.getByRole("button", { name: "Criar cofre de sincronização" });
  await create.focus();
  await page.keyboard.press("Enter");
  await expect.poll(() => created).toBe(1);

  await expect(create).toHaveAttribute("aria-disabled", "true");
  await expect(create).toBeFocused();
  await page.keyboard.press("Enter");
  release.resolve();

  await expect(
    page.getByRole("heading", { name: "Aparelhos conectados" }),
  ).toBeFocused();
  await expect(page.locator(".toast-card")).toContainText("Cofre criado.");
  expect(created).toBe(1);
});
