import { expect, type Page } from "@playwright/test";
import { editor } from "~/platform/fixtures";
import type { fixture } from "~/platform/hosting";

export type Site = Awaited<ReturnType<typeof fixture>>;

export const custom = { name: "Cursinho Popular da Vila", shortName: "Cursinho" };
export const standard = { name: "Atlas de Estudos", shortName: "Atlas" };

export interface Saved {
  name: string;
  shortName: string;
  icon: null | { url: string; width: number; height: number };
}

export function brand(page: Page) {
  return page.getByRole("banner").getByRole("link", { name: /, início$/ });
}

export async function drawIcon(page: Page, width = 640, height = 480) {
  const bytes = await page.evaluate(
    async ([wide, tall]) => {
      const canvas = new OffscreenCanvas(wide, tall);
      const context = canvas.getContext("2d") as OffscreenCanvasRenderingContext2D;

      context.fillStyle = "#c2410c";
      context.fillRect(0, 0, wide, tall);
      context.fillStyle = "#ffffff";
      context.fillRect(wide / 2 - 80, tall / 2 - 80, 160, 160);

      const blob = await canvas.convertToBlob({ type: "image/png" });

      return [...new Uint8Array(await blob.arrayBuffer())];
    },
    [width, height],
  );

  return { name: "icone.png", mimeType: "image/png", buffer: Buffer.from(bytes) };
}

export async function patchIdentity(page: Page, origin: string, data: object) {
  const session = await page.request.get(`${origin}/api/admin/me`);
  const { csrfToken } = await session.json();

  return page.request.patch(`${origin}/api/admin/site`, {
    headers: { Origin: origin, "X-CSRF-Token": csrfToken ?? "" },
    data,
  });
}

export async function savedIdentity(page: Page, save: () => Promise<unknown>) {
  const [response] = await Promise.all([
    page.waitForResponse(
      (reply) =>
        new URL(reply.url()).pathname === "/api/admin/site" &&
        reply.request().method() === "PATCH",
    ),
    save(),
  ]);

  expect(response.status()).toBe(200);

  return {
    sent: response.request().postDataJSON(),
    saved: (await response.json()) as Saved,
  };
}

export async function signInMember(page: Page, site: Site, role: string) {
  const db = await site.host.getD1Database("DB", "atlas-backend");
  const email = `${crypto.randomUUID()}@example.test`;

  await db
    .prepare(`INSERT INTO student_users (id,email,password_hash,email_verified,role)
    SELECT ?,?,password_hash,1,? FROM admin_users WHERE username=?`)
    .bind(crypto.randomUUID(), email, role, editor)
    .run();

  await page.goto(`${site.origin}/?acesso=entrar`);
  const dialog = page.getByRole("dialog", { name: "Entrar no Atlas" });
  await dialog.getByRole("textbox", { name: "E-mail", exact: true }).fill(email);
  await dialog.getByLabel("Senha", { exact: true }).fill(site.password);
  await dialog.getByRole("button", { name: "Entrar", exact: true }).click();
  await expect(page.locator("html")).toHaveAttribute(
    "data-session",
    role === "student" ? "student" : "staff",
  );
}
