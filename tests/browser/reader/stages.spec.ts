import { expect, test } from "../../inputs/browser";

const path = "/aulas/territorio?etapa=ler-um-mapa";

test("a linha conserva a posição e destaca a ação de leitura ao receber foco", async ({
  page,
}) => {
  await page.goto(path);
  await page.keyboard.press("Tab");
  const row = page.locator(".courseReading").first();
  await expect(row).toBeVisible();
  const style = () =>
    row.evaluate((link) => {
      const action = link.querySelector(".readCue");

      if (!action) {
        throw new Error("A ação de leitura está ausente.");
      }

      const cue = getComputedStyle(action);
      const surface = getComputedStyle(link);

      return {
        surface: [surface.backgroundColor, surface.translate],
        cue: [cue.backgroundColor, cue.boxShadow, cue.outlineStyle],
      };
    });
  const resting = await style();
  await row.focus();
  await expect(row).toBeFocused();
  await expect.poll(async () => (await style()).cue).not.toEqual(resting.cue);
  expect((await style()).surface).toEqual(resting.surface);
  await row.press("Enter");
  await expect(page).toHaveURL((url) => url.pathname === "/aulas/territorio/escala");
});

test("a contagem acompanha a abertura e começa a voltar ao recolher", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto(path);
  await page.locator(".tabRail[data-painted]").waitFor();
  const stage = page.locator("details.courseStage").first();
  await expect(stage.locator("summary")).toBeVisible();

  for (const direction of ["closing", "opening"]) {
    const movement = await stage.evaluate((panel) => {
      const amount = panel.querySelector(".courseAmount");
      const summary = panel.querySelector("summary");

      if (!amount || !summary) {
        throw new Error("Cabeçalho da etapa ausente.");
      }

      const start = getComputedStyle(amount).backgroundColor;
      summary.click();
      const animation = amount
        .getAnimations()
        .find(
          (item) =>
            item instanceof CSSTransition &&
            item.transitionProperty === "background-color",
        );

      if (!animation?.effect) {
        throw new Error("A contagem da etapa mudou sem transição.");
      }

      animation.pause();
      animation.currentTime = Number(animation.effect.getTiming().duration) / 2;
      const middle = getComputedStyle(amount).backgroundColor;
      animation.finish();

      return {
        direction: panel.getAttribute("data-folding"),
        start,
        middle,
        end: getComputedStyle(amount).backgroundColor,
      };
    });

    expect(movement.direction).toBe(direction);
    expect(movement.middle).not.toBe(movement.start);
    expect(movement.middle).not.toBe(movement.end);
    await expect(stage).not.toHaveAttribute("data-folding", direction);
  }

  await page.emulateMedia({ reducedMotion: "reduce" });
  await stage.locator("summary").press("Space");
  await expect(stage).not.toHaveAttribute("open", "");
  const badge = stage.locator(".courseAmount");
  expect(await badge.evaluate((el) => el.getAnimations({ subtree: true }).length)).toBe(
    0,
  );
});
