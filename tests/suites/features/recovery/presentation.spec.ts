import { expect } from "@playwright/test";
import { learner } from "~/features/identity/fixture";
import { mailSite } from "~/platform/mail";
import { test } from "~/platform/tls";
import { requestLink } from "./index";

test.use({ trace: "off", video: "off", screenshot: "off" });

test("a recuperação distingue falha de rede de um link que deixou de valer", async ({
  page,
  localCertificate,
}) => {
  await using site = await mailSite(localCertificate);
  const { email } = await learner(site);

  try {
    await page.goto(`${site.origin}/?conta=recuperar`);
    const link = await requestLink(page, site, email);
    await page.route(
      "**/api/student/password/reset/options",
      (route) => route.abort(),
      { times: 1 },
    );
    await page.goto(link.href);

    const retry = page.getByRole("button", { name: "Tentar novamente" });
    const replacement = page.getByRole("link", { name: "Solicitar novo link" });
    await expect(page.getByRole("alert")).toContainText(
      "Não foi possível verificar o link",
    );
    await expect(replacement).toHaveCount(0);
    await expect(page).toHaveURL(`${site.origin}/?conta=redefinir`);

    await retry.click();
    const password = page.getByLabel("Nova senha", { exact: true });
    await expect(password).toBeVisible();
    await expect(password).toHaveAccessibleDescription("Mínimo de 12 caracteres");

    const db = await site.host.getD1Database("DB", "atlas-backend");
    await db
      .prepare("UPDATE student_password_resets SET expires_at=unixepoch()-1")
      .run();

    await password.fill(crypto.randomUUID());
    await page.getByRole("button", { name: "Redefinir senha" }).click();
    await expect(page.getByRole("alert")).toContainText("Link inválido ou expirado");
    await expect(retry).toHaveCount(0);
    await expect(password).toHaveCount(0);
    await expect(replacement).toHaveAttribute("href", "/?conta=recuperar");
  } finally {
    await page.close();
  }
});
