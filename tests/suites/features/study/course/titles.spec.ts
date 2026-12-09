import { expect, type Locator } from "@playwright/test";
import { test } from "~/platform/hosting/site";

test("no celular estreito, o título da aula quebra em até duas linhas", async ({
  page,
  site,
}) => {
  await page.setViewportSize({ width: 320, height: 700 });
  await page.goto(`${site.origin}/aulas/matematica`);
  const title = page
    .getByRole("list", { name: "Aulas da sequência" })
    .getByText("Unidades do desenho", { exact: true });

  await expect(title).toBeVisible();
  expect(await lines(title)).toBe(2);
  expect(await clipped(title)).toBe(false);
});

function lines(target: Locator) {
  return target.evaluate((node) => {
    const height = node.getBoundingClientRect().height;
    const line = Number.parseFloat(getComputedStyle(node).lineHeight);

    return Math.round(height / line);
  });
}

function clipped(target: Locator) {
  return target.evaluate((node) => {
    const overflowsDown = node.scrollHeight > node.clientHeight + 1;
    const overflowsSide = node.scrollWidth > node.clientWidth + 1;

    return overflowsDown || overflowsSide;
  });
}
