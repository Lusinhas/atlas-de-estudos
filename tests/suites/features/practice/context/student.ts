import type { Page } from "@playwright/test";
import type { Miniflare } from "miniflare";
import { students } from "~/platform/fixtures/students";

interface Site {
  origin: string;
  host: Miniflare;
}

export async function enroll(page: Page, site: Site) {
  const { session } = await students(site.host, false);

  await page
    .context()
    .addCookies([{ name: "atlas_student_session", value: session, url: site.origin }]);
}

export function address(site: Site, path: string) {
  return new URL(path, site.origin).href;
}
