import { expect } from "@playwright/test";
import { learner, sessionCookie } from "~/features/identity/fixture";
import { test } from "~/platform/mail/site";
import { openLink, requestLink } from "./index";

test.use({ trace: "off", video: "off", screenshot: "off" });

test("o estudante recupera a senha pelo endereço enviado e retorna à conta", async ({
  page,
  site,
}) => {
  test.setTimeout(90_000);
  const { email } = await learner(site);
  const replacement = crypto.randomUUID();

  try {
    const { origin } = site;
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto(origin);
    await page.getByRole("link", { name: "Entrar", exact: true }).click();
    await page.getByRole("link", { name: "Esqueci minha senha" }).click();
    const back = page
      .getByRole("dialog", { name: "Recuperar senha" })
      .getByRole("link", { name: "Voltar para o login" });
    await expect(back).toHaveClass(/\bidentity-back\b/);
    await expect(back).toHaveAttribute("href", "/?acesso=entrar");
    const link = await requestLink(page, site, email);
    await back.click();
    await expect(page).toHaveURL(`${origin}/?acesso=entrar`);

    const token = link.hash.slice(1);
    let disclosed = false;
    page.on("request", (request) => {
      const referrer = request.headers().referer ?? "";
      if (request.url().includes(token) || referrer.includes(token)) {
        disclosed = true;
      }
    });
    expect((await openLink(page, link)).method).toBe("none");
    await expect(page.getByLabel("Código de seis dígitos")).toHaveCount(0);
    await page.getByLabel("Nova senha", { exact: true }).fill(replacement);
    const completed = page.waitForResponse(
      (res) => new URL(res.url()).pathname === "/api/student/password/reset/complete",
    );
    await page.getByRole("button", { name: "Redefinir senha" }).click();
    expect((await completed).status()).toBe(200);
    await expect(page.getByRole("status")).toContainText("Senha alterada");
    await expect(page).toHaveURL(`${origin}/?acesso=entrar`);
    const toast = page.locator(".toast");
    await expect(toast).toHaveCSS("position", "fixed");
    await expect(toast).toHaveCSS("animation-name", "none");

    const close = page.getByRole("button", { name: "Fechar aviso" });
    const emailField = page.getByLabel("E-mail", { exact: true });
    await emailField.focus();
    await close.focus();
    await close.press("Escape");
    await expect(emailField).toBeFocused();
    await expect(toast).toHaveCount(0);

    await page.reload();
    await expect(
      page.getByRole("button", { name: "Entrar", exact: true }),
    ).toBeEnabled();
    await expect(toast).toHaveCount(0);
    await page.getByLabel("E-mail", { exact: true }).fill(email);
    await page.getByLabel("Senha", { exact: true }).fill(replacement);
    const remember = page.getByRole("checkbox", { name: "Lembrar de mim" });
    await expect(remember).not.toBeChecked();
    await remember.check();

    await page.getByRole("button", { name: "Entrar", exact: true }).click();
    await expect(page.locator("html")).toHaveAttribute("data-session", "student");
    const factors = page.waitForResponse(
      (res) => new URL(res.url()).pathname === "/api/student/mfa",
    );
    await page.goto(`${origin}/conta/seguranca`);
    const response = await factors;
    expect(response.status()).toBe(200);
    expect(await response.json()).toEqual({ totp: false, passkeys: [] });
    await expect(
      page
        .getByRole("region", { name: "Verificação em duas etapas" })
        .getByText("Desativada", { exact: true }),
    ).toBeVisible();

    const cookie = await sessionCookie(page);
    expect(cookie).toMatchObject({
      secure: true,
      httpOnly: true,
      path: "/",
      sameSite: "Lax",
    });
    expect(cookie?.expires).toBeGreaterThan(Date.now() / 1000);
    await page.goto(`${origin}/conta`);
    await page.getByRole("button", { name: "Sair da conta" }).click();
    await expect(
      page.getByRole("button", { name: "Entrar", exact: true }),
    ).toBeVisible();
    expect(await sessionCookie(page)).toBeUndefined();
    expect(await page.evaluate(async () => (await fetch("/api/catalog")).status)).toBe(
      401,
    );
    expect(disclosed).toBe(false);
  } finally {
    await page.context().close();
  }
});
