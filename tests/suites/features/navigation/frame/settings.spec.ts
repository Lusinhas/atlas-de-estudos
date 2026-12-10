import { expect } from "@playwright/test";
import { enterTeam } from "~/platform/accounts";
import { test } from "~/platform/hosting/site";
import { clipped, line, pills, search } from "./measure";

test.use({ trace: "off", video: "off", screenshot: "off" });

const recess = 8.5;

test("a busca compacta fica recuada no menu e alinhada às colunas das linhas", async ({
  page,
  site,
  hasTouch,
}) => {
  await enterTeam(page, site);
  await page.goto(`${site.origin}/admin/transferir`);
  if (hasTouch) {
    await page.getByRole("button", { name: "Abrir menu", exact: true }).click();
    await page
      .locator("#secoes")
      .evaluate((drawer) =>
        Promise.allSettled(drawer.getAnimations().map((motion) => motion.finished)),
      );
  }

  const nav = page.locator("#secoes .settings-nav");
  const current = nav.locator('a[aria-current="page"]');
  await expect(current).toHaveAccessibleName("Importar e exportar");
  const field = await search(nav);
  const row = await line(current);

  expect(field.height).toBe(hasTouch ? 44 : 32);
  expect(field.left).toBeCloseTo(row.left + recess, 0);
  expect(field.right).toBeCloseTo(row.right - recess, 0);
  expect(field.glass).toBeCloseTo(row.icon, 0);
  expect(field.text).toBeCloseTo(row.label, 0);
  expect(field.border).toBe("rgba(0, 0, 0, 0)");
  expect(await pills(nav)).toHaveLength(1);
  expect(await clipped(nav)).toEqual([]);
});
