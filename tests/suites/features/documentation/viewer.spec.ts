import { expect, type Locator, type Page, test } from "@playwright/test";

test("as setas e os seletores do Swagger usam os desenhos do Atlas", async ({
  page,
}) => {
  await page.goto("/api/docs");
  const tag = page.locator(".opblock-tag-section").first();
  await tag.locator(".opblock-tag button").press("Enter");
  const operation = tag.locator(".opblock").first();
  await operation.locator(".opblock-summary-control").press("Enter");
  await expect(operation.getByLabel("Tipo de mídia").first()).toBeVisible();

  const arrows = await page.locator("#swagger-ui svg.arrow").evaluateAll((icons) =>
    icons.map((icon) => {
      const bounds = icon.getBoundingClientRect();
      const path = icon.querySelector("path");
      return {
        size: `${bounds.width}x${bounds.height}`,
        drawn: !!path?.getAttribute("d"),
        turned: path?.hasAttribute("transform"),
        expanded: icon.closest("button")?.getAttribute("aria-expanded") === "true",
      };
    }),
  );
  expect(arrows.length).toBeGreaterThan(2);
  for (const { expanded, turned, ...arrow } of arrows) {
    expect(arrow).toEqual({ size: "16x16", drawn: true });
    expect(turned).toBe(expanded);
  }

  const selects = await page.locator("#swagger-ui select").evaluateAll((fields) =>
    fields.map((field) => {
      const style = getComputedStyle(field);
      return [
        style.backgroundSize,
        style.paddingRight,
        style.backgroundRepeat,
        style.backgroundColor,
      ];
    }),
  );
  const surface = await tone(page, "--surface");
  expect(selects.length).toBeGreaterThan(1);
  for (const select of selects) {
    expect(select).toEqual(["16px 16px", "40px", "no-repeat", surface]);
  }

  await expect(operation.locator(".opblock-summary-method")).toHaveCSS(
    "background-color",
    await tone(page, "--sunken"),
  );
  await expect(operation.locator(".tab-item.active .opblock-title span")).toHaveCSS(
    "background-color",
    await tone(page, "--choice"),
  );
  const example = operation.locator(".response-col_description pre").first();
  await expect(example).toHaveCSS("color", await tone(page, "--text"));
  await expect(example.locator("span[style]")).toHaveCount(0);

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
  const drawer = page.locator("#secoes");
  const toggle = header.getByRole("button", { name: "Abrir menu", exact: true });
  const lessons = page
    .getByRole("navigation", { name: "Seções de estudo" })
    .getByRole("link", { name: "Aulas" });

  await toggle.click();
  await expect(lessons).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(drawer).toBeHidden();
  await expect(toggle).toBeFocused();

  await toggle.tap();
  await expect(lessons).toBeVisible();
  await tapBeside(page, drawer);
  await expect(drawer).toBeHidden();
  await expect(lessons).toBeHidden();

  await toggle.tap();
  await expect(drawer).toBeVisible();
  await page.evaluate(() => {
    window.dispatchEvent(new PageTransitionEvent("pageshow", { persisted: true }));
  });
  await expect(drawer).toBeHidden();
  await expect(toggle).toBeVisible();
});

function tone(page: Page, token: string) {
  return page.evaluate((name) => {
    const probe = document.createElement("i");
    probe.style.color = `var(${name})`;
    document.body.append(probe);
    const color = getComputedStyle(probe).color;
    probe.remove();

    return color;
  }, token);
}

async function tapBeside(page: Page, drawer: Locator) {
  const edge = await drawer.boundingBox();
  const size = page.viewportSize();

  if (!edge || !size) {
    throw new Error("O menu aberto e a janela precisam ter dimensões.");
  }

  await page.touchscreen.tap((edge.x + edge.width + size.width) / 2, size.height / 2);
}
