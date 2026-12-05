import { expect } from "@playwright/test";
import { editor } from "~/platform/fixtures";
import { fixture } from "~/platform/hosting";
import { listener, test } from "~/platform/tls";
import { mailHost, recoveryLink } from "./mailbox";

test.use({ trace: "off", video: "off", screenshot: "off" });

test("o estudante recupera a senha pelo endereço enviado e retorna à conta", async ({
  page,
  localCertificate,
}) => {
  test.setTimeout(90_000);
  await using socket = listener(localCertificate);
  const site = await fixture(0, false, true, mailHost(socket));
  const email = `${crypto.randomUUID()}@example.invalid`;
  const replacement = crypto.randomUUID();

  try {
    const db = await site.host.getD1Database("DB", "atlas-backend");
    await db
      .prepare(`INSERT INTO student_users (id,email,password_hash,email_verified)
      SELECT ?,?,password_hash,1 FROM admin_users WHERE username=?`)
      .bind(crypto.randomUUID(), email, editor)
      .run();

    const { origin } = socket;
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
    await page.getByRole("button", { name: "Entrar", exact: true }).click();
    await expect(page.getByRole("button", { name: "Sair da conta" })).toBeVisible();
    expect(disclosed).toBe(false);
  } finally {
    await site.close();
  }
});
