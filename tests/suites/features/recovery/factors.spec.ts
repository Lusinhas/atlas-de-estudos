import { expect, type Page } from "@playwright/test";
import { enrollPasskey, enrollTotp } from "~/features/identity";
import { code, passkeys } from "~/features/identity/authenticator";
import { learner, sessionCookie, signIn } from "~/features/identity/fixture";
import { test } from "~/platform/tls";
import { accountState, openLink, rejectLinkAlone, requestLink } from "./index";
import { mailSite } from "./workers";

test.use({ trace: "off", video: "off", screenshot: "off" });

const scenarios = [
  { name: "somente TOTP", totp: true, passkey: false },
  { name: "TOTP e passkey", totp: true, passkey: true },
  { name: "somente passkey", totp: false, passkey: true },
];

for (const scenario of scenarios) {
  test(`o estudante recupera a conta com ${scenario.name}`, async ({
    page,
    localCertificate,
  }) => {
    test.setTimeout(90_000);
    await using site = await mailSite(localCertificate);
    const user = await learner(site);
    const replacement = crypto.randomUUID();

    try {
      await signIn(page, site.origin, user);
      const key = scenario.passkey ? await registerKey(page, user.password) : undefined;
      const totp = scenario.totp ? await enrollTotp(page, user.password) : undefined;
      await page.context().clearCookies();
      await page.goto(`${site.origin}/?conta=recuperar`);
      const link = await requestLink(page, site, localCertificate, user.email);
      const options = await openLink(page, link);
      expect(options.method).toBe(totp ? "totp" : "passkey");
      await page.getByLabel("Nova senha", { exact: true }).fill(replacement);

      if (totp) {
        await expect(page.getByRole("button", { name: /passkey/i })).toHaveCount(0);
        await page.getByLabel("Código de seis dígitos").fill(totp.used);
        const refused = await complete(page, "Redefinir senha");
        expect(refused.status()).toBe(400);
        expect((await refused.json()).error?.code).toBe("RESET_INVALID");
        await expect(page.getByRole("alert")).toBeVisible();
      } else {
        const allowed = options.publicKey?.allowCredentials;
        expect(allowed?.length === 1 && allowed[0].id === key).toBe(true);
        await expect(page.getByLabel("Código de seis dígitos")).toHaveCount(0);
        await rejectLinkAlone(page, link, replacement);
      }

      expect(await accountState(site, user.email, user.password)).toEqual({
        passwordMatches: true,
        sessions: 1,
        links: 1,
      });
      if (totp) {
        await page.getByLabel("Código de seis dígitos").fill(await code(totp.uri));
      }

      const action = totp
        ? "Redefinir senha"
        : "Confirmar com passkey e redefinir senha";
      expect((await complete(page, action)).status()).toBe(200);
      await expect(page.getByRole("status")).toContainText("Senha alterada");
      expect(await sessionCookie(page)).toBeUndefined();
      expect(await accountState(site, user.email, replacement)).toEqual({
        passwordMatches: true,
        sessions: 0,
        links: 0,
      });
    } finally {
      await page.close();
    }
  });
}

async function registerKey(page: Page, password: string) {
  await passkeys(page);
  return enrollPasskey(page, password);
}

async function complete(page: Page, name: string) {
  const completed = page.waitForResponse(
    (res) => new URL(res.url()).pathname === "/api/student/password/reset/complete",
  );
  await page.getByRole("button", { name, exact: true }).click();
  return completed;
}
