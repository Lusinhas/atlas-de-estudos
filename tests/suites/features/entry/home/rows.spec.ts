import { expect, type Locator, test } from "@playwright/test";

test("as linhas dos caminhos respondem ao mouse e a cena da abertura permanece estável", async ({
  page,
  hasTouch,
}) => {
  await page.goto("/");
  const card = page.locator(".paths .path-row").first();
  const screen = page.locator(".welcome-stage");

  for (const reducedMotion of ["no-preference", "reduce"] as const) {
    await page.emulateMedia({ reducedMotion });
    await page.mouse.move(0, 0);
    const rest = await settled(card);
    const still = await settled(screen);

    if (hasTouch) {
      await screen.tap();
      expect(await settled(card)).toEqual(rest);
    } else {
      await card.hover();
      const active = await settled(card);

      expect(active.background).not.toBe(rest.background);
      await screen.hover();
    }

    expect(await settled(screen)).toEqual(still);
    await page.mouse.move(0, 0);
    expect(await settled(card)).toEqual(rest);
  }
});

test("os caminhos formam uma só lista na caixa, sem buraco em nenhuma largura", async ({
  page,
}) => {
  const phone = (page.viewportSize()?.width ?? 1440) < 1024;
  const widths = phone ? [320, 390, 720] : [1024, 1280, 1440];
  await page.goto("/");
  const region = page.getByRole("region", { name: "Seções de estudo" });
  const rows = region.getByRole("link");

  await expect(region.locator(":scope > .sheet-head > h2")).toHaveText(
    "Seções de estudo",
  );
  await expect(rows).toHaveCount(5);

  for (const width of widths) {
    await page.setViewportSize({ width, height: 900 });
    const edges = await rows.evaluateAll((links) =>
      links.map((link) => {
        const box = link.getBoundingClientRect();

        return `${Math.round(box.left)}:${Math.round(box.width)}`;
      }),
    );
    expect(new Set(edges).size, `${width}px`).toBe(1);

    const descriptions = region.locator(".path-copy small");
    const starts = await descriptions.evaluateAll((nodes) =>
      nodes.map((node) => Math.round(node.getBoundingClientRect().left)),
    );
    expect(new Set(starts).size).toBe(1);
    await expect(descriptions.first()).toHaveCSS("border-left-width", "0px");
  }
});

function settled(piece: Locator) {
  return piece.evaluate(async (element) => {
    await Promise.all(element.getAnimations().map((animation) => animation.finished));
    const style = getComputedStyle(element);

    return {
      translate: style.translate,
      transform: style.transform,
      shadow: style.boxShadow,
      background: style.backgroundColor,
    };
  });
}
