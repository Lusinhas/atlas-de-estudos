import { type Browser, expect } from "@playwright/test";
import {
  brand,
  custom,
  type Saved,
  type Site,
} from "~/features/brand/support/identity";
import { test } from "~/platform/hosting/site";
import { iconUrl } from "./home";

export async function checkPublicBar(browser: Browser, site: Site, saved: Saved) {
  await test.step("a barra pública e a janela de acesso usam a identidade", async () => {
    const db = await site.host.getD1Database("DB", "atlas-backend");
    await db
      .prepare("UPDATE student_settings SET access_required = 1 WHERE id = 1")
      .run();
    const context = await browser.newContext();
    const visitor = await context.newPage();

    try {
      await expect(async () => {
        await visitor.goto(site.origin);
        await expect(visitor.locator(".mast-public-links")).toHaveAttribute(
          "aria-label",
          `Seções do ${custom.shortName}`,
          { timeout: 1000 },
        );
      }).toPass({ timeout: 20_000 });
      const bar = visitor.getByRole("banner");
      await expect(brand(visitor).locator("img")).toHaveAttribute(
        "src",
        iconUrl(saved),
      );
      await bar.getByRole("link", { name: "Entrar" }).click();
      await expect(
        visitor.getByRole("dialog", { name: `Entrar no ${custom.shortName}` }),
      ).toBeVisible();
    } finally {
      await context.close();
    }
  });
}
