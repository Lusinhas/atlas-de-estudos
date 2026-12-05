import { expect, test } from "../../inputs/browser";

import { luminance } from "../appearance";

test("a seleção desliza sobre os rótulos fixos ao trocar de seção", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/questoes");
  const menu = page.getByRole("navigation", { name: "Seções de estudo" });
  await menu.locator(".tabRail[data-painted]").waitFor();
  await page.evaluate(() => document.fonts.ready);

  for (const title of ["Redações", "Questões"]) {
    const target = menu.getByRole("link", { name: title });
    const marker = target.locator(".tabMark");
    const motion = await marker.evaluateHandle((layer) => {
      const result = new Promise<string[]>((resolve) => {
        layer.addEventListener(
          "transitionrun",
          () => {
            const slide = layer
              .getAnimations()
              .find(
                (animation) =>
                  (animation as CSSTransition).transitionProperty === "clip-path",
              );

            if (!slide?.effect) {
              resolve([]);

              return;
            }

            const duration = Number(slide.effect.getTiming().duration);
            slide.pause();
            const clips = [0, 0.5, 1].map((progress) => {
              slide.currentTime = duration * progress;

              return getComputedStyle(layer).clipPath;
            });

            slide.play();
            resolve(clips);
          },
          { once: true },
        );
      });

      return { result };
    });
    await target.click();
    const clips = await motion.evaluate((probe) => probe.result);
    await motion.dispose();
    expect(new Set(clips).size).toBe(3);
    await expect(target).toHaveAttribute("aria-current", "page");

    const overlay = target.locator(".tabMirror");
    const ink = await overlay.evaluate((el) => getComputedStyle(el).color);
    expect(1.05 / (luminance(ink) + 0.05)).toBeGreaterThanOrEqual(4.5);
    const positions = await target
      .locator(".tabLabel")
      .evaluateAll((labels) =>
        labels.map((label) => label.getBoundingClientRect().toJSON()),
      );
    expect(positions).toHaveLength(2);
    const [actual, painted] = positions;
    expect(painted).toEqual(actual);
    await expect(menu.getByRole("link")).toHaveCount(6);
  }
});

test("a primeira troca após inatividade anima durante o carregamento", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.clock.install();
  await page.goto("/aulas");
  const menu = page.getByRole("navigation", { name: "Seções de estudo" });
  await menu.locator(".tabRail[data-painted]").waitFor();
  const target = menu.getByRole("link", { name: "Redações" });
  const marker = target.locator(".tabMark");
  await page.clock.fastForward("15:00");

  const request = Promise.withResolvers<void>();
  const release = Promise.withResolvers<void>();
  await page.route("**/redacoes.data*", async (route) => {
    request.resolve();
    await release.promise;
    await route.continue();
  });
  await marker.evaluate((element) => {
    element.addEventListener("transitionrun", (event) => {
      if ((event as TransitionEvent).propertyName === "clip-path") {
        element.setAttribute("data-moved", "");
      }
    });
  });

  try {
    await target.press("Enter", { noWaitAfter: true });
    await request.promise;
    await expect(marker).toHaveAttribute("data-moved", "", { timeout: 3000 });
  } finally {
    release.resolve();
  }

  await expect(target).toHaveAttribute("aria-current", "page");
});

test("a próxima questão anima mesmo quando o caminho mantém a mesma profundidade", async ({
  page,
}) => {
  await page.goto("/questoes/14028d21-9d06-45ae-8711-70e37034b9c5");
  await expect(page.locator(".tabRail[data-painted]")).toBeVisible();
  const next = page.getByRole("link", { name: "Próxima questão" });
  const target = await next.getAttribute("href");
  await next.click();

  await expect(page).toHaveURL((url) => url.pathname === target);
  await expect(page.locator("html")).toHaveAttribute("data-turn", "forward");
  await page.goBack();
  await expect(next).toBeVisible();
  await expect(page.locator("html")).toHaveAttribute("data-turn", "back");
});
