import { expect, test } from "@playwright/test";
import { editor } from "~/platform/fixtures";
import { closeBrowser } from "~/platform/hosting";
import { policySite } from "./site";

test.use({ trace: "off", video: "off", screenshot: "off" });

test("o ambiente libera o acervo aos visitantes e preserva o controle de acesso salvo", async ({
  page,
}) => {
  test.setTimeout(70000);
  const site = await policySite({
    ATLAS_STUDENT_ACCESS_REQUIRED: "0",
    ATLAS_STUDENT_EMAIL_VERIFICATION_REQUIRED: "1",
  });
  const origin = site.origin;

  try {
    expect((await page.goto(`${origin}/questoes`))?.status()).toBe(200);
    await expect(page).toHaveURL(`${origin}/questoes`);
    await expect(page.getByRole("heading", { level: 1 })).toContainText(/questões/i);
    expect((await page.request.get(`${origin}/api/questions`)).status()).toBe(200);
    expect(
      (await page.request.get(`${origin}/api/admin/student-settings`)).status(),
    ).toBe(401);
    expect((await page.request.get(`${origin}/api/student/mfa`)).status()).toBe(401);
    await page.goto(`${origin}/?conta=recuperar`);
    const back = page
      .getByRole("dialog", { name: "Recuperar senha" })
      .getByRole("link", { name: "Voltar para a entrada" });
    await expect(back).toHaveCount(1);
    await back.click();
    await expect(page).toHaveURL(`${origin}/?acesso=entrar`);
    await expect(page.getByRole("dialog", { name: "Entrar no Atlas" })).toBeVisible();

    const session = await page.request.post(`${origin}/api/admin/login`, {
      headers: { Origin: origin },
      data: { username: editor, password: site.password },
    });
    expect(session.ok()).toBe(true);
    await page.goto(`${origin}/admin/politicas`);
    const policy = page.getByRole("switch", {
      name: "Exigir entrada para acessar o acervo",
    });
    await expect(policy).not.toBeChecked();
    await expect(policy).toBeDisabled();
    await expect(policy).toHaveAccessibleDescription(
      /O ambiente mantém o acervo aberto a visitantes/,
    );
    const verification = page.getByRole("switch", {
      name: "Exigir verificação de e-mail",
    });
    await expect(verification).toBeChecked();
    await expect(verification).toBeDisabled();
    await expect(verification).toHaveAccessibleDescription(/exige a confirmação/);

    await page
      .getByRole("switch", { name: "Permitir que estudantes criem contas" })
      .check();
    const [saved] = await Promise.all([
      page.waitForResponse((response) => response.request().method() === "PATCH"),
      page.waitForNavigation(),
      page.getByRole("button", { name: "Salvar configurações" }).click(),
    ]);
    expect(saved.status()).toBe(200);
    expect(saved.request().postDataJSON()).toEqual({ registrationOpen: true });
    const db = await site.host.getD1Database("DB", "atlas-backend");
    expect(
      await db
        .prepare(`SELECT registration_open, access_required, email_verification_required
                  FROM student_settings`)
        .first(),
    ).toEqual({
      registration_open: 1,
      access_required: 1,
      email_verification_required: 0,
    });

    const refused = await page.request.post(`${origin}/api/student/register`, {
      headers: { Origin: origin },
      data: {
        email: `${crypto.randomUUID()}@example.test`,
        password: crypto.randomUUID(),
      },
    });
    expect(refused.status()).toBe(503);
    expect((await refused.json()).error.code).toBe("EMAIL_UNAVAILABLE");
  } finally {
    await closeBrowser(page, site);
  }
});
