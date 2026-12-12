import { expect, type Page } from "@playwright/test";
import { accessDialog } from "~/features/access/dialog/support";
import type { fixture } from "~/platform/hosting";

export type Site = Awaited<ReturnType<typeof fixture>>;

export const rule = /Use 15 caracteres ou mais\. Evite senhas comuns/;

export async function enrollment(page: Page, site: Site) {
  const db = await site.host.getD1Database("DB", "atlas-backend");
  await db.prepare("UPDATE student_settings SET registration_open=1 WHERE id=1").run();
  await page.goto(`${site.origin}/?acesso=cadastro`);
  const dialog = accessDialog(page, "Criar conta de estudante");
  await expect(dialog).toBeVisible();

  return dialog;
}
