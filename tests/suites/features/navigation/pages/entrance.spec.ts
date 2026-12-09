import { expect, test } from "@playwright/test";

test("a entrada alternativa sobe o conteúdo sem rolagem lateral e termina parada", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/provas");
  const layout = await page.evaluate(() => {
    const root = document.documentElement;
    root.classList.add("arriving");
    const main = document.querySelector("main");
    if (!main) {
      throw new Error("O arquivo de provas precisa do conteúdo.");
    }

    const animations = main.getAnimations();
    for (const animation of animations) {
      animation.pause();
      animation.currentTime = 0;
    }

    const start = getComputedStyle(main);
    const rising = { translate: start.translate, opacity: start.opacity };
    const horizontal = root.scrollWidth > innerWidth;
    for (const animation of animations) {
      animation.finish();
    }

    const end = getComputedStyle(main);

    return { rising, horizontal, translate: end.translate, opacity: end.opacity };
  });
  expect(layout).toEqual({
    rising: { translate: "0px 8px", opacity: "0" },
    horizontal: false,
    translate: "none",
    opacity: "1",
  });
});
