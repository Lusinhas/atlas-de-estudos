import { expect, test } from "@playwright/test";
import { register } from "~/features/enrollment";
import { signInManager } from "~/platform/accounts";
import { closeBrowser } from "~/platform/hosting";
import { policySite } from "./site";

test.use({ trace: "off", video: "off", screenshot: "off" });

test("o ambiente abre o cadastro e preserva a preferência salva pelo administrador", async ({
  page,
}) => {
  test.setTimeout(70000);
  const site = await policySite({
    ATLAS_STUDENT_REGISTRATION_OPEN: "1",
    ATLAS_STUDENT_EMAIL_VERIFICATION_REQUIRED: "0",
  });

  try {
    const db = await site.host.getD1Database("DB", "atlas-backend");
    await db.prepare("UPDATE student_settings SET email_verification_required=1").run();
    await page.goto(`${site.origin}/?conta=entrar`);
    await register(page, `${crypto.randomUUID()}@example.test`, crypto.randomUUID());

    await signInManager(page, site);
    await page.goto(`${site.origin}/admin/politicas`);
    const policy = page.getByRole("switch", {
      name: "Permitir que estudantes criem contas",
    });
    await expect(policy).toBeChecked();
    await expect(policy).toBeDisabled();
    await expect(policy).toHaveAccessibleDescription(
      /O ambiente mantém o cadastro público aberto/,
    );
    const verification = page.getByRole("switch", {
      name: "Exigir verificação de e-mail",
    });
    await expect(verification).not.toBeChecked();
    await expect(verification).toBeDisabled();
    await expect(verification).toHaveAccessibleDescription(/dispensa a confirmação/);

    const [saved] = await Promise.all([
      page.waitForResponse((response) => response.request().method() === "PATCH"),
      page.waitForNavigation(),
      page.getByRole("button", { name: "Salvar configurações" }).click(),
    ]);
    expect(saved.status()).toBe(200);
    expect(saved.request().postDataJSON()).toEqual({ accessRequired: true });
    expect(
      await db
        .prepare(`SELECT registration_open, access_required, email_verification_required
                  FROM student_settings`)
        .first(),
    ).toEqual({
      registration_open: 0,
      access_required: 1,
      email_verification_required: 1,
    });
  } finally {
    await closeBrowser(page, site);
  }
});
