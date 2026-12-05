import { expect, test } from "@playwright/test";
import { learner } from "~/features/identity/fixture";
import { fixture } from "~/platform/hosting";

test.use({ trace: "off", video: "off", screenshot: "off" });

test("uma instalação sem remetente não oferece nem inicia recuperação", async ({
  page,
}) => {
  const site = await fixture(0, false, true);

  try {
    const { email } = await learner(site);
    const session = await page.request.get(`${site.origin}/api/student/session`);
    expect((await session.json()).passwordRecoveryAvailable).toBe(false);

    await page.goto(`${site.origin}/?conta=entrar`);
    await expect(
      page.getByRole("button", { name: "Entrar", exact: true }),
    ).toBeVisible();
    await expect(page.getByRole("link", { name: "Esqueci minha senha" })).toHaveCount(
      0,
    );

    await page.goto(`${site.origin}/?conta=recuperar`);
    await expect(page.getByRole("alert")).toContainText("Recuperação indisponível");
    await expect(page.getByLabel("E-mail", { exact: true })).toHaveCount(0);

    await page.goto(`${site.origin}/?conta=redefinir#${crypto.randomUUID()}`);
    await expect(page).toHaveURL(`${site.origin}/?conta=redefinir`);
    await expect(page.getByRole("alert")).toContainText("Recuperação indisponível");
    await expect(page.getByLabel("Nova senha", { exact: true })).toHaveCount(0);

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
  } finally {
    await page.close();
    await site.close();
  }
});
