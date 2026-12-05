import { expect, type Page, test } from "@playwright/test";
import { code, passkeys } from "./authenticator";
import { signIn, signOut, studentSite } from "./fixture";

test.use({ trace: "off", screenshot: "off", video: "off" });

test("o estudante cadastra os dois fatores e escolhe um a cada acesso", async ({
  page,
}) => {
  test.setTimeout(90_000);
  const site = await studentSite();

  try {
    const detach = await passkeys(page);
    await signIn(page, site.origin, site.first);
    const enrollment = await enrollTotp(page, site.first.password);
    await enrollPasskey(page, site.first.password);

    await signOut(page, site.origin);
    await signIn(page, site.origin, site.first);
    const factors = page.getByRole("region", { name: "Verificação em duas etapas" });
    await factors.getByRole("radio", { name: "Passkey" }).check();
    await factors.getByRole("button", { name: "Usar passkey" }).click();
    await expect(page.getByRole("button", { name: "Sair da conta" })).toBeVisible();

    await signOut(page, site.origin);
    await signIn(page, site.origin, site.first);
    await factors.getByRole("radio", { name: "Aplicativo autenticador" }).check();
    const entry = factors.getByLabel("Código de seis dígitos");
    await entry.fill(enrollment.used);
    await factors.getByRole("button", { name: "Confirmar código" }).click();
    await expect(factors.getByRole("alert")).toBeVisible();
    await entry.fill(await code(enrollment.uri));
    await factors.getByRole("button", { name: "Confirmar código" }).click();

    await expect(
      page.getByRole("button", { name: "Remover aplicativo autenticador" }),
    ).toBeVisible();
    await expect(
      page.getByRole("button", { name: "Remover Chave local" }),
    ).toBeVisible();
    const remove = page.getByRole("button", { name: "Remover Chave local" });
    await remove.click();
    const dialog = page.getByRole("dialog", { name: "Remover Chave local?" });
    await dialog.getByRole("button", { name: "Cancelar" }).click();
    await expect(remove).toBeFocused();
    await remove.click();
    await dialog.getByLabel("Senha atual").fill(site.first.password);
    await dialog.getByRole("button", { name: "Remover método" }).click();
    await expect(remove).toHaveCount(0);
    await expect(
      page.getByRole("button", { name: "Remover aplicativo autenticador" }),
    ).toBeVisible();

    await detach();
  } finally {
    await site.close();
  }
});

async function enrollTotp(page: Page, password: string) {
  await page
    .getByRole("button", { name: "Configurar aplicativo autenticador" })
    .click();
  const dialog = page.getByRole("dialog", {
    name: "Configurar aplicativo autenticador",
  });
  await dialog.getByLabel("Senha atual").fill(password);
  await dialog.getByRole("button", { name: "Continuar" }).click();
  const image = dialog.getByRole("img", { name: /Código QR/ });
  await expect(image).toBeVisible();
  expect(
    await image.evaluate((node) =>
      (node as HTMLImageElement).src.startsWith("data:image/svg+xml,"),
    ),
  ).toBe(true);
  const uri = await dialog
    .getByRole("link", { name: "Abrir no aplicativo autenticador" })
    .getAttribute("href");
  if (!uri) {
    throw new Error("A provisão local precisa informar o endereço do autenticador.");
  }

  const used = await code(uri, -1);
  await dialog.getByLabel("Código de seis dígitos").fill(used);
  await dialog.getByRole("button", { name: "Confirmar e ativar" }).click();
  await expect(dialog).toHaveCount(0);
  await expect(
    page.getByRole("button", { name: "Remover aplicativo autenticador" }),
  ).toBeVisible();

  return { used, uri };
}

async function enrollPasskey(page: Page, password: string) {
  await page.getByRole("button", { name: "Cadastrar passkey" }).click();
  const dialog = page.getByRole("dialog", { name: "Configurar passkey" });
  await dialog.getByLabel("Nome da passkey").fill("Chave local");
  await dialog.getByLabel("Senha atual").fill(password);
  await dialog.getByRole("button", { name: "Continuar" }).click();
  await expect(dialog.getByText(/mesma passkey/)).toBeVisible();
  const response = await page.request.get(new URL("/api/student/mfa", page.url()).href);
  expect(response.status()).toBe(200);
  const registry = await response.json();
  expect(registry.passkeys).toEqual([]);
  await expect(page.getByRole("button", { name: "Remover Chave local" })).toHaveCount(
    0,
  );
  await dialog.getByRole("button", { name: "Confirmar e ativar" }).click();
  await expect(page.getByRole("button", { name: "Remover Chave local" })).toBeVisible();
}
