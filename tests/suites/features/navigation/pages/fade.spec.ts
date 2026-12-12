import { expect, type Page, test } from "@playwright/test";
import { section } from "~/features/navigation/loading/pace";

test("as páginas esmaecem e sobem com a moldura parada e respeitam movimento reduzido", async ({
  page,
}) => {
  const bar = (page.viewportSize()?.width ?? 1440) >= 1024 ? "atlas-bar" : "none";
  await page.addInitScript(() => {
    window.addEventListener("pagereveal", ({ viewTransition }) => {
      if (!viewTransition) {
        return;
      }

      void viewTransition.ready.then(() => {
        const root = document.documentElement;
        const arrival = getComputedStyle(root, "::view-transition-new(atlas-page)");
        const leaving = getComputedStyle(root, "::view-transition-old(atlas-page)");
        const marker = document.querySelector(".sections-rail .tab-mark");
        const shell = document.querySelector(".mast");

        root.dataset.turn = [
          arrival.animationName,
          arrival.animationDuration,
          arrival.animationDelay,
          leaving.animationDuration,
          marker ? getComputedStyle(marker).transitionDuration : "",
          shell ? getComputedStyle(shell).viewTransitionName : "",
        ].join("|");
      });
    });
  });
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/aulas?area=matematica");

  await (await section(page, "Treinos")).click();
  await expect(page).toHaveURL(/\/treinos$/);

  const turn = `atlas-enter|0.22s|0.08s|0.08s|0.26s, 0.26s|${bar}`;
  await expect.poll(() => movement(page)).toBe(turn);
  const curve = "cubic-bezier(0.22, 1, 0.36, 1)";
  await expect
    .poll(() =>
      page.evaluate(
        () =>
          getComputedStyle(
            document.documentElement,
            "::view-transition-new(atlas-page)",
          ).animationTimingFunction,
      ),
    )
    .toBe(curve);
  expect(
    await page.evaluate(() => ({
      referrer: document.referrer,
      arrival: sessionStorage.getItem("atlas:arrival"),
    })),
  ).toEqual({ referrer: "", arrival: null });
  await expect(await section(page, "Treinos")).toBeInViewport();
  await (await section(page, "Aulas")).click();
  await expect(page).toHaveURL(/\/aulas$/);

  await expect.poll(() => movement(page)).toBe(turn);

  await page.emulateMedia({ reducedMotion: "reduce" });
  await (await section(page, "Treinos")).click();
  await expect(page).toHaveURL(/\/treinos$/);

  await expect.poll(() => movement(page)).toBe("none|0s|0s|-|0s, 0s|-");
});

function movement(page: Page) {
  return page.evaluate(() => {
    const root = document.documentElement;
    const screen = document.querySelector("main");
    const marker = document.querySelector(".sections-rail .tab-mark");

    if (!screen || !marker) {
      return "";
    }

    const content = getComputedStyle(screen);

    return (
      root.dataset.turn ??
      [
        content.animationName,
        content.animationDuration,
        content.animationDelay,
        "-",
        getComputedStyle(marker).transitionDuration,
        "-",
      ].join("|")
    );
  });
}
