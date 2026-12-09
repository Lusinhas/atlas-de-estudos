import { expect, type Page, test } from "@playwright/test";
import { sessionCookie, signIn, signOut, studentSite } from "~/platform/accounts";
import { closeBrowser } from "~/platform/hosting";
import { code, passkeys } from "./authenticator";
import { enrollPasskey, enrollTotp, openSecurity } from "./index";

test.use({ trace: "off", screenshot: "off", video: "off" });

const still = /^0s(, 0s)*$/;
const moving = /[1-9]/;

test("as janelas de configuração animam a entrada e a saída e devolvem o foco", async ({
  page,
}) => {
  const site = await studentSite();

  try {
    await signIn(page, site.origin, site.first);
    await expect(page.getByRole("heading", { name: "Perfil", level: 1 })).toBeVisible();
    await openSecurity(page);
    await page.evaluate(() => {
      document.addEventListener("transitionrun", (event) => {
        const dialog = event.target;
        if (
          !(dialog instanceof HTMLDialogElement) ||
          event.propertyName !== "opacity"
        ) {
          return;
        }

        const closing = dialog.hasAttribute("data-closing");
        const root = document.documentElement.dataset;
        if (event.pseudoElement === "::backdrop") {
          root.backdropExit = String(closing && dialog.matches(":modal"));
        } else if (closing) {
          root.dialogExit = String(dialog.matches(":modal"));
        } else {
          dialog.dataset.entered = event.propertyName;
        }
      });
    });

    const methods = [
      ["Cadastrar passkey", "Configurar passkey"],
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
        await page.emulateMedia({ reducedMotion });
        await opener.press("Enter");
        await expect(dialog).toBeVisible();
        expect(
          await dialog.evaluate((node) => node.contains(document.activeElement)),
        ).toBe(true);
        await expect(dialog.getByRole("heading", { name: title })).toHaveCSS(
          "outline-style",
          "none",
        );
        const reduced = reducedMotion === "reduce";
        if (reduced) {
          await expect(dialog).toHaveCSS("transition-duration", still);
          await expect(dialog).not.toHaveAttribute("data-entered");
        } else {
          await expect(dialog).toHaveAttribute("data-entered", "opacity");
          await expect(dialog).toHaveCSS("transition-duration", moving);
          await dialog.evaluate((node) =>
            Promise.allSettled(node.getAnimations().map((motion) => motion.finished)),
          );
        }

        expect(
          await dialog.evaluate(
            (node) => getComputedStyle(node, "::backdrop").transitionDuration,
          ),
        ).toMatch(reduced ? still : moving);
        const pageRoot = page.locator("html");
        await pageRoot.evaluate((root) => {
          root.removeAttribute("data-dialog-exit");
          root.removeAttribute("data-backdrop-exit");
        });
        if (cancel) {
          await dialog.getByRole("button", { name: "Cancelar" }).click();
        } else {
          await page.keyboard.press("Escape");
        }

        if (!reduced) {
          await expect(pageRoot).toHaveAttribute("data-dialog-exit", "true");
          await expect(pageRoot).toHaveAttribute("data-backdrop-exit", "true");
        }

        await expect(dialog).toHaveCount(0);
        await expect(opener).toBeFocused();
        if (reduced) {
          await expect(pageRoot).not.toHaveAttribute("data-dialog-exit");
        }
      }
    }
  } finally {
    await closeBrowser(page, site);
  }
});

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
