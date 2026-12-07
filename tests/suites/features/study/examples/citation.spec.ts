import { expect, test } from "@playwright/test";
import { routes } from "~/features/rendering/routes";

test("a questão de origem sem fonte aparece como texto, sem destino nem inversão", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto(routes.exemplos);
  const example = page.locator("#exemplo");
  const citation = example.locator(".st-citation");

  await expect(citation.locator("small")).toHaveText("Questão de origem");
  await expect(citation.locator("strong")).toHaveText("BL 2026 · Questão 1");
  await expect(example.getByRole("link")).toHaveCount(0);
  await expect(citation).not.toHaveAttribute("target");
  await expect(citation).not.toHaveAttribute("aria-label");
  await expect(citation.locator(".st-cue")).toHaveCount(0);

  const rest = await citation.evaluate((node) => {
    const style = getComputedStyle(node);
    return [style.backgroundColor, style.color];
  });
  await citation.hover();
  await expect(citation).toHaveCSS("background-color", rest[0]);
  await expect(citation).toHaveCSS("color", rest[1]);
  await expect(citation).toHaveCSS("cursor", "auto");
});
