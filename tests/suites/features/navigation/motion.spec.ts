import { expect, type Page, test } from "@playwright/test";

test("as seções deslizam na direção de leitura e respeitam movimento reduzido", async ({
  page,
}) => {
  await page.addInitScript(() => {
    window.addEventListener("pagereveal", ({ viewTransition }) => {
      if (!viewTransition) {
        return;
      }

      void viewTransition.ready.then(() => {
        const root = document.documentElement;
        const arrival = getComputedStyle(root, "::view-transition-new(atlas-page)");
        const tab = getComputedStyle(root, "::view-transition-group(atlas-tab)");

        root.dataset.turn = [arrival.animationDuration, tab.animationDuration].join(
          "|",
        );
      });
    });
  });
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/aulas?area=matematica");

  const navigation = page.getByRole("navigation", { name: "Seções de estudo" });

  await navigation.getByRole("link", { name: "Treinos" }).click();

  await expect.poll(() => movement(page)).toBe("0.23s|0.245s|36px");
  expect(
    await page.evaluate(() => ({
      referrer: document.referrer,
      arrival: sessionStorage.getItem("atlas:arrival"),
    })),
  ).toEqual({ referrer: "", arrival: null });
  await expect(navigation.getByRole("link", { name: "Treinos" })).toBeInViewport();
  await navigation.getByRole("link", { name: "Aulas" }).click();

  await expect.poll(() => movement(page)).toBe("0.23s|0.245s|-36px");

  await page.emulateMedia({ reducedMotion: "reduce" });
  await navigation.getByRole("link", { name: "Treinos" }).click();

  await expect.poll(() => movement(page)).toBe("0s|0s|36px");
});

function movement(page: Page) {
  return page.evaluate(() => {
    const root = document.documentElement;
    const screen = document.querySelector("main");
    const marker = document.querySelector(".sections .selected-face");

    if (!screen || !marker) {
      return "";
    }

    const visual =
      root.dataset.turn ??
      [
        getComputedStyle(screen).animationDuration,
        getComputedStyle(marker).animationDuration,
      ].join("|");
    const offset = getComputedStyle(root).getPropertyValue("--arrival-offset");

    return [visual, offset].join("|");
  });
}

test("a entrada alternativa contém o deslocamento e libera a largura ao terminar", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/provas");
  const layout = await page.evaluate(() => {
    const root = document.documentElement;
    root.classList.add("arriving");
    const wrapper = document.getElementById("atlas");
    const main = document.querySelector("main");
    if (!wrapper || !main) {
      throw new Error("O arquivo de provas precisa do conteúdo e de seu contêiner.");
    }

    const animations = [...wrapper.getAnimations(), ...main.getAnimations()];
    for (const animation of animations) {
      animation.pause();
      animation.currentTime = 0;
    }

    const moving = main.getBoundingClientRect().right > innerWidth;
    const horizontal = root.scrollWidth > innerWidth;
    for (const animation of animations) {
      animation.finish();
    }

    return { moving, horizontal, released: getComputedStyle(wrapper).overflowX };
  });
  expect(layout).toEqual({ moving: true, horizontal: false, released: "visible" });
});
