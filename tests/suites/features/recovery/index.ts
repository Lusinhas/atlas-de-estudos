import { expect, type Page } from "@playwright/test";
import type { Certificate } from "~/platform/tls";
import { recoveryLink } from "./mailbox";
import type { mailSite } from "./workers";

type Site = Awaited<ReturnType<typeof mailSite>>;

export async function requestLink(
  page: Page,
  site: Site,
  certificate: Certificate,
  email: string,
) {
  await page.getByLabel("E-mail", { exact: true }).fill(email);
  const sent = page.waitForResponse(
    (res) => new URL(res.url()).pathname === "/api/student/password/reset/request",
  );
  await page.getByRole("button", { name: "Enviar link de recuperação" }).click();
  expect((await sent).status()).toBe(202);
  await expect(page.getByRole("status")).toContainText(/se houver uma conta/i);

  return recoveryLink(certificate.cert, site.origin, email);
}

export async function openLink(page: Page, link: URL) {
  const options = page.waitForResponse(
    (res) => new URL(res.url()).pathname === "/api/student/password/reset/options",
  );
  await page.goto(link.href);
  const response = await options;
  expect(response.status()).toBe(200);
  expect(new URL(page.url()).hash.length).toBe(0);
  return (await response.json()) as {
    method: string;
    publicKey?: { allowCredentials: { id: string }[] };
  };
}

export async function accountState(site: Site, email: string, password: string) {
  const db = await site.host.getD1Database("DB", "atlas-backend");
  const row = await db
    .prepare(`SELECT password_hash,
      (SELECT COUNT(*) FROM student_sessions WHERE student_id=u.id
         AND level='full' AND expires_at>unixepoch()) AS sessions,
      (SELECT COUNT(*) FROM student_password_resets WHERE student_id=u.id
         AND expires_at>unixepoch()) AS links FROM student_users u WHERE email=?`)
    .bind(email)
    .first<{ password_hash: string; sessions: number; links: number }>();
  if (!row) {
    throw new Error("A conta de teste precisa estar cadastrada.");
  }

  return {
    passwordMatches: await Bun.password.verify(password, row.password_hash),
    sessions: row.sessions,
    links: row.links,
  };
}

export async function rejectLinkAlone(page: Page, link: URL, password: string) {
  const refused = await page.evaluate(
    async (body) => {
      const response = await fetch("/api/student/password/reset/complete", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      return { status: response.status, code: (await response.json()).error?.code };
    },
    { token: link.hash.slice(1), password },
  );
  expect(refused).toEqual({ status: 400, code: "RESET_INVALID" });
}
