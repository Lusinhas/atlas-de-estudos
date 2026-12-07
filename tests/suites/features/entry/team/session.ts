import { expect, type Page } from "@playwright/test";
import { editor } from "~/platform/fixtures";

interface Site {
  origin: string;
  password: string;
}

export async function enterTeam(page: Page, site: Site) {
  const session = await page.request.post(`${site.origin}/api/admin/login`, {
    headers: { Origin: site.origin },
    data: { username: editor, password: site.password },
  });

  expect(session.ok()).toBe(true);
}
