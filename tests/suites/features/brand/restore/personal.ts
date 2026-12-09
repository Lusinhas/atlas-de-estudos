import { expect, type Page } from "@playwright/test";
import {
  custom,
  drawIcon,
  patchIdentity,
  type Site,
} from "~/features/brand/support/identity";
import { enterTeam } from "~/platform/accounts";

export async function personalize(page: Page, site: Site) {
  await enterTeam(page, site);
  const image = await drawIcon(page, 256, 256);
  const upload = image.buffer.toString("base64");
  const response = await patchIdentity(page, site.origin, {
    ...custom,
    icon: { upload },
  });

  expect(response.status()).toBe(200);
  await page.goto(`${site.origin}/admin/identidade`);
}
