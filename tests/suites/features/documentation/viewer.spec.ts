import { expect, test } from "@playwright/test";

test("as setas e os seletores do Swagger usam os desenhos do Atlas", async ({
  page,
}) => {
  await page.goto("/api/docs");
  const tag = page.locator(".opblock-tag-section").first();
  await tag.locator(".opblock-tag button").press("Enter");
  const operation = tag.locator(".opblock").first();
  await operation.locator(".opblock-summary-control").press("Enter");
  await expect(operation.getByLabel("Media Type").first()).toBeVisible();

  const arrows = await page.locator("#swagger-ui svg.arrow").evaluateAll((icons) =>
    icons.map((icon) => {
      const bounds = icon.getBoundingClientRect();
      const path = icon.querySelector("path");
      return {
        size: `${bounds.width}x${bounds.height}`,
        rendering: icon.getAttribute("shape-rendering"),
        pixels: /^(?:M\d+ \d+h\d+v\d+H\d+z)+$/.test(path?.getAttribute("d") ?? ""),
        turned: path?.hasAttribute("transform"),
        expanded: icon.closest("button")?.getAttribute("aria-expanded") === "true",
      };
    }),
  );
  expect(arrows.length).toBeGreaterThan(2);
  for (const { expanded, turned, ...arrow } of arrows) {
    expect(arrow).toEqual({ size: "16x16", rendering: "crispEdges", pixels: true });
    expect(turned).toBe(expanded);
  }

  const selects = await page.locator("#swagger-ui select").evaluateAll((fields) =>
    fields.map((field) => {
      const style = getComputedStyle(field);
      return [style.backgroundSize, style.paddingRight, style.backgroundRepeat];
    }),
  );
  expect(selects.length).toBeGreaterThan(1);
  for (const select of selects) {
    expect(select).toEqual(["10px 6px", "32px", "no-repeat"]);
  }

  await page.emulateMedia({ forcedColors: "active" });
  const native = await page.locator("#swagger-ui select").evaluateAll((fields) =>
    fields.map((field) => {
      const style = getComputedStyle(field);
      return [style.backgroundImage, style.appearance];
    }),
  );
  for (const select of native) {
    expect(select).toEqual(["none", "auto"]);
  }
});

test("no celular, o menu da documentação fecha com Escape, toque fora e histórico", async ({
  page,
  hasTouch,
}) => {
  test.skip(!hasTouch, "As seções ficam no menu apenas no celular.");
  await page.goto("/api/docs");
  const header = page.getByRole("banner");
  const menu = header.locator(".mast-menu");
  const toggle = menu.locator("summary");
  const lessons = header
    .getByRole("navigation", { name: "Seções de estudo" })
    .getByRole("link", { name: "Aulas" });

  await toggle.click();
  await expect(toggle.getByText("Fechar", { exact: true })).toBeVisible();
  await expect(lessons).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(toggle.getByText("Menu", { exact: true })).toBeVisible();
  await expect(menu).not.toHaveAttribute("open");
  await expect(lessons).toBeHidden();
  await expect(toggle).toBeFocused();

  await toggle.tap();
  await expect(lessons).toBeVisible();
  await page.getByText("Consulte as operações públicas de leitura e prática").tap();
  await expect(menu).not.toHaveAttribute("open");
  await expect(lessons).toBeHidden();

  await toggle.tap();
  await expect(menu).toHaveAttribute("open", "");
  await page.evaluate(() => {
    window.dispatchEvent(new PageTransitionEvent("pageshow", { persisted: true }));
  });
  await expect(menu).not.toHaveAttribute("open");
  await expect(toggle.getByText("Menu", { exact: true })).toBeVisible();
});
