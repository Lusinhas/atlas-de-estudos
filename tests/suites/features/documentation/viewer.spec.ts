import { expect, test } from "@playwright/test";
import { token } from "~/platform/browser";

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
  const surface = await token(page, "--surface");
  expect(selects.length).toBeGreaterThan(1);
  for (const select of selects) {
    expect(select).toEqual(["16px 16px", "40px", "no-repeat", surface]);
  }

  await expect(operation.locator(".opblock-summary-method")).toHaveCSS(
    "background-color",
    await token(page, "--sunken"),
  );
  await expect(operation.locator(".tab-item.active .opblock-title span")).toHaveCSS(
    "background-color",
    await token(page, "--choice"),
  );
  const example = operation.locator(".response-col_description pre").first();
  await expect(example).toHaveCSS("color", await token(page, "--text"));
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

test("os parâmetros mostram o tipo em tinta suave e a pontuação junto ao texto", async ({
  page,
}) => {
  await page.goto("/api/docs");
  await page.locator(".opblock-tag", { hasText: "Questões" }).first().click();
  const operation = page.locator(".opblock", { hasText: "/api/questions" }).first();
  await operation.locator(".opblock-summary").first().click();

  const type = operation.locator(".parameter__type").first();
  const text = operation.locator(".parameters .renderedMarkdown p").first();
  const tab = operation.locator(".tab-item.active .opblock-title span").first();

  await expect(type).toHaveCSS("color", await token(page, "--text-soft"));
  await expect(text).toHaveText("Aceita repetições e valores separados por vírgula.");
  await expect(text).toHaveCSS("font-variant-numeric", "normal");
  await expect(tab).toHaveCSS("min-height", "30px");
});
