import { expect, type Page, test } from "@playwright/test";
import {
  code,
  enrollPasskey,
  enrollTotp,
  openSecurity,
  passkeys,
} from "~/features/identity";
import { sessionCookie, signIn, signOut, studentSite } from "~/platform/accounts";
import { closeBrowser } from "~/platform/hosting";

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
    await refusePassword(page, site.first.email);
    await signIn(page, site.origin, site.first, true);
    const factors = page.getByRole("region", { name: "Verificação em duas etapas" });
    await expect(factors).toBeVisible();
    expect((await sessionCookie(page))?.expires).toBe(-1);
    expect((await page.request.get(`${site.origin}/api/catalog`)).status()).toBe(401);
    await factors.getByRole("radio", { name: "Chave de acesso" }).check();
    await factors.getByRole("button", { name: "Usar chave de acesso" }).click();
    await expect(page.getByRole("button", { name: "Sair da conta" })).toBeVisible();

    expect((await sessionCookie(page))?.expires).toBeGreaterThan(Date.now() / 1000);

    await signOut(page, site.origin);
    await signIn(page, site.origin, site.first);
    await factors.getByRole("radio", { name: "Aplicativo autenticador" }).check();
    const entry = factors.getByLabel("Código de seis dígitos");
    await entry.fill(enrollment.used);
    await factors.getByRole("button", { name: "Confirmar código" }).click();
    await expect(factors.getByRole("alert")).toBeVisible();
    await expect(entry).toBeFocused();
    await expect(entry).toHaveAccessibleDescription(
      (await factors.locator(".action-error").textContent()) ?? "",
    );
    await entry.fill(await code(enrollment.uri));
    await factors.getByRole("button", { name: "Confirmar código" }).click();
    await expect(page.getByRole("button", { name: "Sair da conta" })).toBeVisible();
    await openSecurity(page);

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

async function refusePassword(page: Page, email: string) {
  const address = page.getByRole("textbox", { name: "E-mail", exact: true });
  const password = page.getByLabel("Senha", { exact: true });
  await address.fill(email);
  await password.fill(crypto.randomUUID());
  await page.getByRole("button", { name: "Entrar", exact: true }).press("Enter");

  const problem = page.locator("form .action-error");
  await expect(problem).toBeVisible();
  const message = (await problem.textContent()) ?? "";
  await expect(address).toBeFocused();
  await expect(address).toHaveAccessibleDescription(message);
  await expect(password).toHaveAccessibleDescription(message);
  await page.keyboard.press("Tab");
  await expect(password).toBeFocused();
}
