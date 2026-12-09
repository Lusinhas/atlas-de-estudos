import { expect, test } from "@playwright/test";
import { enrollPasskey, passkeys } from "~/features/identity";
import { moving } from "~/features/identity/dialogs/cycle";
import { signIn, studentSite } from "~/platform/accounts";
import { closeBrowser } from "~/platform/hosting";

test.use({
  trace: "off",
  screenshot: "off",
  video: "off",
  reducedMotion: "no-preference",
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
    await expect(dialog).toHaveCSS("transition-property", /opacity/);
    await expect(dialog).toHaveCSS("transition-duration", moving);
    await expect(dialog.getByText(/remover o último método/)).toBeVisible();
    await dialog.getByRole("button", { name: "Cancelar" }).click();
    await expect(remove).toBeFocused();
    await remove.click();
    await dialog.getByLabel("Senha atual").fill(site.first.password);
    await dialog.getByRole("button", { name: "Remover método" }).click();
    await expect(remove).toHaveCount(0);
    const factors = page.getByRole("region", { name: "Verificação em duas etapas" });
    await expect(factors.getByText("Desativada", { exact: true })).toBeVisible();
    await expect(factors.getByText(/ainda não cadastrou/)).toHaveCount(0);
    await detach();
  } finally {
    await closeBrowser(page, site);
  }
});
