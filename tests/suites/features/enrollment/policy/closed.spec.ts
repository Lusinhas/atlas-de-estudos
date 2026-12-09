import { expect, test } from "@playwright/test";
import { signInManager } from "~/platform/accounts";
import { closeBrowser } from "~/platform/hosting";
import { policySite } from "./site";

test.use({ trace: "off", video: "off", screenshot: "off" });

test("o ambiente pode exigir login e fechar o cadastro mesmo com preferências abertas", async ({
  page,
}) => {
  test.setTimeout(70000);
  const site = await policySite({
    ATLAS_STUDENT_ACCESS_REQUIRED: "1",
    ATLAS_STUDENT_REGISTRATION_OPEN: "0",
    ATLAS_STUDENT_EMAIL_VERIFICATION_REQUIRED: "1",
  });

  try {
    const db = await site.host.getD1Database("DB", "atlas-backend");
    await db
      .prepare("UPDATE student_settings SET access_required=0, registration_open=1")
      .run();
    expect((await page.request.get(`${site.origin}/api/questions`)).status()).toBe(401);
    await page.goto(`${site.origin}/?conta=cadastro`);
    await expect(page.getByRole("heading", { name: "Cadastro fechado" })).toBeVisible();

    await signInManager(page, site);
    await page.goto(`${site.origin}/admin/politicas`);
    const access = page.getByRole("switch", {
      name: "Exigir entrada para acessar o acervo",
    });
    const registration = page.getByRole("switch", {
      name: "Permitir que estudantes criem contas",
    });
    await expect(access).toBeChecked();
    await expect(access).toBeDisabled();
    await expect(access).toHaveAccessibleDescription(/O ambiente exige login/);
    await expect(registration).not.toBeChecked();
    await expect(registration).toBeDisabled();
    await expect(registration).toHaveAccessibleDescription(/cadastro público fechado/);

    await expect(
      page.getByRole("button", { name: "Salvar configurações" }),
    ).toBeDisabled();
  } finally {
    await closeBrowser(page, site);
  }
});
