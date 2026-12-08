import { expect, type Page } from "@playwright/test";
import {
  enter,
  open,
  radio,
  recordId,
  tile,
} from "~/features/disciplines/support/editor";
import { test } from "~/platform/hosting/site";

test("as setas escolhem o ícone, o foco aparece e a escolha é gravada", async ({
  page,
  site,
}) => {
  await enter(page, site);
  await open(page, site, "/admin/categorias/novo");
  await page.getByLabel("Nome da categoria").fill("Ciências Humanas");
  await page.getByLabel("Identificador na URL").fill("humanas");
  await page.getByLabel("Descrição", { exact: true }).focus();
  await page.keyboard.press("Tab");
  const none = radio(page, "Sem ícone");
  await expect(none).toBeFocused();
  await expect(none).toBeChecked();

  await page.keyboard.press("ArrowLeft");
  await expect(radio(page, "Imagem própria")).toBeChecked();
  await expect(page.getByRole("button", { name: "Enviar imagem" })).toBeVisible();
  await page.keyboard.press("ArrowRight");
  await page.keyboard.press("ArrowRight");
  const book = radio(page, "Livro");
  await expect(book).toBeFocused();
  await expect(book).toBeChecked();
  await expect(page.getByRole("button", { name: "Enviar imagem" })).toHaveCount(0);

  for (let step = 0; step < 16; step += 1) {
    await page.keyboard.press("ArrowRight");
  }

  const globe = radio(page, "Globo");
  const chosen = tile(page, "Globo");
  await expect(globe).toBeFocused();
  await expect(globe).toBeChecked();
  await expect(chosen).toHaveCSS("outline-style", "solid");
  await expect(chosen).toHaveCSS("outline-color", await token(page, "--focus"));
  await expect(tile(page, "Livro")).toHaveCSS("outline-style", "none");
  const ring = await chosen.evaluate((node) => getComputedStyle(node).outlineWidth);
  expect(Number.parseFloat(ring)).toBeGreaterThanOrEqual(2);
  const choice = await token(page, "--choice");
  await expect(chosen).toHaveCSS("background-color", choice);
  await expect(tile(page, "Livro")).not.toHaveCSS("background-color", choice);

  await page.getByLabel("Nome da categoria").press("Enter");
  await recordId(page, "categorias");
  await expect(radio(page, "Globo")).toBeChecked();
});

async function token(page: Page, name: string) {
  return page.evaluate((property) => {
    const probe = document.createElement("span");
    probe.style.color = `var(${property})`;
    document.body.append(probe);
    const color = getComputedStyle(probe).color;
    probe.remove();
    return color;
  }, name);
}

test("os alvos do seletor têm 44 px e a grade se ajusta a 320 px", {
  tag: "@celular",
}, async ({ page, site }) => {
  await enter(page, site);
  await page.setViewportSize({ width: 320, height: 720 });
  await open(page, site, "/admin/disciplinas/novo");
  const grid = page.locator(".icon-grid");
  await grid.scrollIntoViewIfNeeded();

  const layout = await page.locator(".icon-option").evaluateAll((options) => ({
    boxes: options.map((option) => option.getBoundingClientRect().toJSON()),
    width: document.documentElement.clientWidth,
    scroll: document.documentElement.scrollWidth,
  }));
  const columns = new Set(layout.boxes.map((box) => Math.round(box.left)));

  expect(layout.boxes).toHaveLength(28);
  expect(layout.scroll).toBeLessThanOrEqual(layout.width);
  expect(columns.size).toBe(2);

  for (const box of layout.boxes) {
    expect(box.width).toBeGreaterThanOrEqual(44);
    expect(box.height).toBeGreaterThanOrEqual(44);
    expect(box.right).toBeLessThanOrEqual(layout.width);
  }
});
