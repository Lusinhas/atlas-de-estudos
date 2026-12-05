import { expect, type Page, test } from "@playwright/test";
import { closeBrowser } from "~/platform/hosting";
import { code, enrollTotp, passkeys } from "./authenticator";
import { sessionCookie, signIn, signOut, studentSite } from "./fixture";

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
    await signIn(page, site.origin, site.first, true);
    const factors = page.getByRole("region", { name: "Verificação em duas etapas" });
    await expect(factors).toBeVisible();
    expect((await sessionCookie(page))?.expires).toBe(-1);
    expect((await page.request.get(`${site.origin}/api/catalog`)).status()).toBe(401);
    await factors.getByRole("radio", { name: "Passkey" }).check();
    await factors.getByRole("button", { name: "Usar passkey" }).click();
    await expect(page.getByRole("button", { name: "Sair da conta" })).toBeVisible();

    expect((await sessionCookie(page))?.expires).toBeGreaterThan(Date.now() / 1000);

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
    expect((await sessionCookie(page))?.expires).toBe(-1);
    await detach();
  } finally {
    await closeBrowser(page, site);
  }
});

test("o estudante confirma a remoção do último fator com a senha", async ({ page }) => {
  test.setTimeout(90_000);
  const site = await studentSite();

  try {
    const detach = await passkeys(page);
    await signIn(page, site.origin, site.first);
    await enrollPasskey(page, site.first.password);
    const remove = page.getByRole("button", { name: "Remover Chave local" });
    await remove.click();
    const dialog = page.getByRole("dialog", { name: "Remover Chave local?" });
    await expect(dialog.getByText(/remover o último método/)).toBeVisible();
    await dialog.getByRole("button", { name: "Cancelar" }).click();
    await expect(remove).toBeFocused();
    await remove.click();
    await dialog.getByLabel("Senha atual").fill(site.first.password);
    await dialog.getByRole("button", { name: "Remover método" }).click();
    await expect(remove).toHaveCount(0);
    await expect(
      page.getByText("Você ainda não cadastrou um segundo método de acesso."),
    ).toBeVisible();
    await detach();
  } finally {
    await closeBrowser(page, site);
  }
});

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
