import { expect } from "@playwright/test";
import { enterTeam } from "~/platform/accounts";
import { test } from "~/platform/hosting/site";

test("Criar registro oferece todas as coleções mesmo em uma tela baixa", async ({
  page,
  site,
}) => {
  const width = page.viewportSize()?.width ?? 1280;
  await page.setViewportSize({ width, height: 520 });
  await enterTeam(page, site);
  await page.goto(`${site.origin}/admin`);
  const trigger = page.getByRole("button", { name: "Criar registro" });
  const menu = page.getByRole("navigation", { name: "Criar registro em" });
  const files = menu.getByRole("link", { name: "Arquivos" });

  await trigger.focus();
  await trigger.press("Enter");
  await expect(menu).toBeVisible();
  await files.focus();
  await expect(files).toBeInViewport({ ratio: 1 });
  await page.keyboard.press("Escape");
  await expect(menu).toBeHidden();
  await expect(trigger).toBeFocused();

  await trigger.click();
  await files.click();
  await expect(page).toHaveURL(/\/admin\/arquivos#criar$/);
  await expect(page.getByRole("region", { name: "Novo arquivo" })).toBeVisible();
});

test("as ações da coleção ficam centradas e se empilham no celular", async ({
  page,
  site,
}) => {
  await page.setViewportSize({ width: 1560, height: 880 });
  await enterTeam(page, site);
  await page.goto(`${site.origin}/admin/categorias`);
  const head = page.locator(".settings-head");
  const purge = head.getByRole("button", { name: "Excluir todas as categorias" });
  const create = head.getByRole("link", { name: "Criar registro" });
  await expect(purge).toBeVisible();
  await expect(create).toBeVisible();
  await page.evaluate(() => document.fonts.ready);

  const measure = (element: Element) => {
    const { x, y, width, height } = element.getBoundingClientRect();
    return { x, y, width, height, center: y + height / 2 };
  };
  const copy = head.locator(".settings-head-copy");
  const title = await copy.evaluate(measure);

  for (const action of [purge, create]) {
    const button = await action.evaluate(measure);
    expect(button.height).toBeGreaterThanOrEqual(44);
    expect(Math.abs(button.center - title.center)).toBeLessThan(1);
  }

  await page.setViewportSize({ width: 390, height: 844 });
  const text = await copy.evaluate(measure);
  const first = await purge.evaluate(measure);
  const second = await create.evaluate(measure);
  expect(first.y).toBeGreaterThan(text.y + text.height);
  expect(second.y).toBeGreaterThan(first.y + first.height);

  for (const action of [first, second]) {
    expect(action.x).toBe(text.x);
    expect(action.width).toBe(text.width);
    expect(action.height).toBeGreaterThanOrEqual(44);
  }

  await create.click();
  await expect(page).toHaveURL(/\/admin\/categorias\/novo$/);
});
