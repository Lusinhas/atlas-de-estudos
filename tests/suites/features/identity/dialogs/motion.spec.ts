import { expect, test } from "@playwright/test";
import { openSecurity } from "~/features/identity";
import { signIn, studentSite } from "~/platform/accounts";
import { closeBrowser } from "~/platform/hosting";
import { cycle, watchDialogs } from "./cycle";

test.use({ trace: "off", screenshot: "off", video: "off" });

test("as janelas de configuração animam a entrada e a saída e devolvem o foco", async ({
  page,
}) => {
  const site = await studentSite();

  try {
    await signIn(page, site.origin, site.first);
    await expect(page.getByRole("heading", { name: "Perfil", level: 1 })).toBeVisible();
    await openSecurity(page);
    await watchDialogs(page);

    const methods = [
      ["Cadastrar chave de acesso", "Configurar chave de acesso"],
      ["Configurar aplicativo autenticador", "Configurar aplicativo autenticador"],
    ] as const;

    for (const [button, title] of methods) {
      const opener = page.getByRole("button", { name: button, exact: true });
      const dialog = page.getByRole("dialog", { name: title, exact: true });
      await opener.focus();

      for (const [reducedMotion, cancel] of [
        ["no-preference", false],
        ["no-preference", true],
        ["reduce", false],
      ] as const) {
        await cycle(page, { opener, dialog, title }, reducedMotion, cancel);
      }
    }
  } finally {
    await closeBrowser(page, site);
  }
});
