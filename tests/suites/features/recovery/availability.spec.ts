import { expect } from "@playwright/test";
import { learner } from "~/features/identity/fixture";
import { test } from "~/platform/hosting/site";

test.use({
  catalog: false,
  accessRequired: true,
  trace: "off",
  video: "off",
  screenshot: "off",
});

test("uma instalação sem remetente não oferece nem inicia recuperação", async ({
  page,
  site,
}) => {
  const { email } = await learner(site);
  const session = await page.request.get(`${site.origin}/api/student/session`);
  expect((await session.json()).passwordRecoveryAvailable).toBe(false);

  await page.goto(`${site.origin}/?conta=entrar`);
  await expect(page.getByRole("button", { name: "Entrar", exact: true })).toBeVisible();
  await expect(page.getByRole("link", { name: "Esqueci minha senha" })).toHaveCount(0);

  await page.goto(`${site.origin}/?conta=recuperar`);
  await expect(page.getByRole("alert")).toContainText("Recuperação indisponível");
  await expect(page.getByLabel("E-mail", { exact: true })).toHaveCount(0);
  const back = page
    .getByRole("main")
    .getByRole("link", { name: "Voltar para o login" });
  await expect(back).toHaveClass(/\bidentity-back\b/);

  await page.goto(`${site.origin}/?conta=redefinir#${crypto.randomUUID()}`);
  await expect(page).toHaveURL(`${site.origin}/?conta=redefinir`);
  await expect(page.getByRole("alert")).toContainText("Recuperação indisponível");
  await expect(page.getByLabel("Nova senha", { exact: true })).toHaveCount(0);
  await expect(back).toHaveClass(/\bidentity-back\b/);
  await back.click();
  await expect(page).toHaveURL(`${site.origin}/?conta=entrar`);

  const db = await site.host.getD1Database("DB", "atlas-backend");
  for (const address of [email, "unknown@example.test"]) {
    const response = await page.request.post(
      `${site.origin}/api/student/password/reset/request`,
      {
        headers: { Origin: site.origin },
        data: { email: address },
      },
    );
    expect(response.status()).toBe(503);
    expect((await response.json()).error.code).toBe("RECOVERY_UNAVAILABLE");
  }
  expect(
    await db
      .prepare("SELECT count(*) AS total FROM student_password_resets")
      .first("total"),
  ).toBe(0);
});
