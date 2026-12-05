import { expect } from "@playwright/test";
import { sessionCookie } from "~/features/identity/fixture";
import { editor } from "~/platform/fixtures";
import { test } from "~/platform/tls";
import { recoveryLink } from "./mailbox";
import { mailSite } from "./workers";

test.use({ trace: "off", video: "off", screenshot: "off" });

test("o estudante recupera a senha pelo endereço enviado e retorna à conta", async ({
  page,
  localCertificate,
}) => {
  test.setTimeout(90_000);
  await using site = await mailSite(localCertificate);
  const email = `${crypto.randomUUID()}@example.invalid`;
  const replacement = crypto.randomUUID();

  try {
    const db = await site.host.getD1Database("DB", "atlas-backend");
    await db
      .prepare(`INSERT INTO student_users (id,email,password_hash,email_verified)
      SELECT ?,?,password_hash,1 FROM admin_users WHERE username=?`)
      .bind(crypto.randomUUID(), email, editor)
      .run();

    const { origin } = site;
    await page.goto(origin);
    await page.getByRole("link", { name: "Entrar", exact: true }).click();
    await page.getByRole("link", { name: "Esqueci minha senha" }).click();
    await page.getByLabel("E-mail", { exact: true }).fill(email);
    const sent = page.waitForResponse(
      (res) => new URL(res.url()).pathname === "/api/student/password/reset/request",
    );
    await page.getByRole("button", { name: "Enviar link de recuperação" }).click();
    expect((await sent).status()).toBe(202);
    await expect(page.getByRole("status")).toContainText(/se houver uma conta/i);
    await page.getByRole("link", { name: "Voltar ao início" }).click();
    await expect(page).toHaveURL(`${origin}/`);

    const link = await recoveryLink(localCertificate.cert, origin, email);
    const token = link.hash.slice(1);
    let disclosed = false;
    page.on("request", (request) => {
      const referrer = request.headers().referer ?? "";
      if (request.url().includes(token) || referrer.includes(token)) {
        disclosed = true;
      }
    });
    await page.goto(link.href);
    await page.getByLabel("Nova senha", { exact: true }).fill(replacement);
    expect(new URL(page.url()).hash.length).toBe(0);
    const completed = page.waitForResponse(
      (res) => new URL(res.url()).pathname === "/api/student/password/reset/complete",
    );
    await page.getByRole("button", { name: "Redefinir senha" }).click();
    expect((await completed).status()).toBe(200);
    await expect(page.getByRole("status")).toContainText("Senha alterada");
    await page.getByLabel("E-mail", { exact: true }).fill(email);
    await page.getByLabel("Senha", { exact: true }).fill(replacement);
    const remember = page.getByRole("checkbox", { name: "Lembrar de mim" });
    await expect(remember).not.toBeChecked();
    await remember.check();

    const factors = page.waitForResponse(
      (res) => new URL(res.url()).pathname === "/api/student/mfa",
    );
    await page.getByRole("button", { name: "Entrar", exact: true }).click();
    const response = await factors;
    expect(response.status()).toBe(200);
    expect(await response.json()).toEqual({ totp: false, passkeys: [] });
    await expect(page.getByText(/ainda não cadastrou um segundo método/)).toBeVisible();

    const cookie = await sessionCookie(page);
    expect(cookie).toMatchObject({
      secure: true,
      httpOnly: true,
      path: "/",
      sameSite: "Lax",
    });
    expect(cookie?.expires).toBeGreaterThan(Date.now() / 1000);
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
    await page.close();
  }
});
