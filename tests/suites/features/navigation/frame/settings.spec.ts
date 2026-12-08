import { expect, type Locator } from "@playwright/test";
import { enterTeam } from "~/features/entry/team/session";
import { test } from "~/platform/hosting/site";

test.use({ trace: "off", video: "off", screenshot: "off" });

test("a busca e as linhas do menu de configurações dividem as mesmas colunas", async ({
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
  expect(field.left).toBeCloseTo(row.left, 0);
  expect(field.right).toBeCloseTo(row.right, 0);
  expect(field.glass).toBeCloseTo(row.icon, 0);
  expect(field.text).toBeCloseTo(row.label, 0);
  expect(await pills(nav)).toHaveLength(1);
  expect(await clipped(nav)).toEqual([]);
});

function search(nav: Locator) {
  return nav.locator(".settings-find").evaluate((label) => {
    const input = label.querySelector("input") as HTMLInputElement;
    const glass = label.querySelector("svg")?.getBoundingClientRect();
    const box = input.getBoundingClientRect();
    const style = getComputedStyle(input);
    const inset =
      Number.parseFloat(style.borderLeftWidth) + Number.parseFloat(style.paddingLeft);

    return {
      left: box.left,
      right: box.right,
      height: box.height,
      glass: (glass?.left ?? 0) + (glass?.width ?? 0) / 2,
      text: box.left + inset,
    };
  });
}

function line(row: Locator) {
  return row.evaluate((link) => {
    const box = link.getBoundingClientRect();
    const icon = link.querySelector("svg")?.getBoundingClientRect();
    const label = link.querySelector(".side-label")?.getBoundingClientRect();

    return {
      left: box.left,
      right: box.right,
      icon: (icon?.left ?? 0) + (icon?.width ?? 0) / 2,
      label: label?.left ?? 0,
    };
  });
}

function pills(nav: Locator) {
  return nav.locator(".settings-groups .side-link").evaluateAll((links) => {
    const boxes = links.map((link) => {
      const box = (link.querySelector(".tab-mark") ?? link).getBoundingClientRect();

      return `${box.left} ${box.right} ${box.height}`;
    });

    return [...new Set(boxes)];
  });
}

function clipped(nav: Locator) {
  return nav
    .locator(".settings-groups .side-label")
    .evaluateAll((labels) =>
      labels
        .filter((label) => label.scrollWidth > label.clientWidth)
        .map((label) => label.textContent),
    );
}
