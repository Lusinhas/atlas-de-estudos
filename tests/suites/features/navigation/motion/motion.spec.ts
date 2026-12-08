import { expect, type Page, test } from "@playwright/test";

test("o carregamento da seção sinaliza a espera e respeita movimento reduzido", async ({
  page,
}) => {
  const reduced = page.viewportSize()?.width === 390;
  await page.emulateMedia({ reducedMotion: reduced ? "reduce" : "no-preference" });
  await page.goto("/");

  const measured = Promise.withResolvers<string[]>();
  await page.exposeFunction("measureLoadingBar", measured.resolve);
  await page.getByRole("main").evaluate((element) => {
    const observer = new MutationObserver(() => {
      const style = getComputedStyle(element, "::before");
      const bar = element.getAnimations({ subtree: true }).find((animation) => {
        const effect = animation.effect;
        return effect instanceof KeyframeEffect && effect.pseudoElement === "::before";
      })?.effect;
      Reflect.get(
        window,
        "measureLoadingBar",
      )([
        element.getAttribute("aria-busy"),
        style.position,
        style.height,
        style.animationDuration,
        bar instanceof KeyframeEffect ? bar.getKeyframes().at(-1)?.transform : "",
      ]);
      observer.disconnect();
    });
    observer.observe(element, { attributes: true, attributeFilter: ["aria-busy"] });
  });

  const send = Promise.withResolvers<void>();
  await page.route("**/aulas", async (route) => {
    await send.promise;
    await route.continue();
  });

  const lessons = await section(page, "Aulas");
  const home = await section(page, "Início");
  const marker = Promise.withResolvers<number[]>();
  await page.exposeFunction("measureSectionMarker", marker.resolve);
  await home.evaluate((link) => {
    window.navigation.addEventListener(
      "navigate",
      () => {
        requestAnimationFrame(async () => {
          const element = link.querySelector(".tab-mark");
          if (!element) {
            return;
          }

          await Promise.allSettled(
            element.getAnimations().map((motion) => motion.finished),
          );
          const mark = getComputedStyle(element);
          const shift = mark.translate === "none" ? [] : mark.translate.split(" ");
          const [x = 0, y = 0] = shift.map(Number.parseFloat);
          const scale = mark.scale === "none" ? 1 : Number.parseFloat(mark.scale);
          const target = link
            .closest(".sections-rail")
            ?.querySelector('a[href="/aulas"]');
          const from = link.getBoundingClientRect();
          const to = target?.getBoundingClientRect() ?? from;
          Reflect.get(
            window,
            "measureSectionMarker",
          )([
            x - (to.left - from.left),
            y - (to.top - from.top),
            from.width * scale - to.width,
          ]);
        });
      },
      { once: true },
    );
  });
  const visit = lessons.click({ noWaitAfter: true });

  try {
    const bar = [
      "true",
      "fixed",
      "3px",
      reduced ? "0s" : "1.2s",
      reduced ? "" : "scaleX(0.94)",
    ];
    await expect(measured.promise).resolves.toEqual(bar);
    for (const difference of await marker.promise) {
      expect(Math.abs(difference)).toBeLessThan(0.5);
    }
  } finally {
    send.resolve();
    await visit;
  }

  await expect(page).toHaveURL(/\/aulas$/);
  await expect(page.getByRole("main")).not.toHaveAttribute("aria-busy", "true");
});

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

test("no celular, a gaveta desliza para fora antes de a página trocar", async ({
  page,
  hasTouch,
}) => {
  test.skip(!hasTouch, "A gaveta existe abaixo de 1024 px.");
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/aulas");
  await page.evaluate(() => {
    window.addEventListener(
      "pageswap",
      () => {
        const drawer = document.getElementById("secoes");
        const state = drawer && {
          open: drawer.matches(":popover-open"),
          shown: getComputedStyle(drawer).display !== "none",
          running: drawer.getAnimations().length,
        };
        sessionStorage.setItem("drawer-swap", JSON.stringify(state));
      },
      { once: true },
    );
  });

  await (await section(page, "Questões")).click();
  await expect(page).toHaveURL(/\/questoes$/);
  const swap = await page.evaluate(() => sessionStorage.getItem("drawer-swap"));

  expect(JSON.parse(swap ?? "null")).toEqual({ open: false, shown: false, running: 0 });
});

async function section(page: Page, name: string) {
  const drawer = page.locator("#secoes");
  const open = await drawer.evaluate((node) => node.matches(":popover-open"));

  if ((page.viewportSize()?.width ?? 1440) < 1024 && !open) {
    await page.getByRole("button", { name: "Abrir menu", exact: true }).click();
  }

  return page
    .getByRole("navigation", { name: "Seções de estudo" })
    .getByRole("link", { name, exact: true });
}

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

test("a transição compõe o conteúdo só durante a troca de documento e o histórico", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.addInitScript(() => {
    function snapshots() {
      const layers = document.getAnimations().flatMap((animation) => {
        const effect = animation.effect;

        return effect instanceof KeyframeEffect ? [effect.pseudoElement] : [];
      });

      return ["old", "new"]
        .map((phase) => layers.includes(`::view-transition-${phase}(atlas-page)`))
        .join(",");
    }

    window.addEventListener("pagereveal", ({ viewTransition }) => {
      const root = document.documentElement;
      root.dataset.pageSnapshots = viewTransition ? "pending" : "fallback";

      if (viewTransition) {
        void viewTransition.ready.then(
          () => {
            root.dataset.pageSnapshots = snapshots();
          },
          () => {
            root.dataset.pageSnapshots = "fallback";
          },
        );
      }
    });

    document.addEventListener("atlas-test-transition", () => {
      const transition = document.startViewTransition(() => {
        document.documentElement.toggleAttribute("data-transition-probe");
      });

      void transition.ready.then(() => {
        document.documentElement.dataset.probeSnapshots = snapshots();
      });
    });
  });
  await page.goto("/");
  const content = page.getByRole("main");
  const root = page.locator("html");
  await page.evaluate(async () => {
    await document.fonts.ready;
    document.dispatchEvent(new Event("atlas-test-transition"));
  });
  await expect(root).toHaveAttribute("data-probe-snapshots", "true,true");
  await page.evaluate(() => document.activeViewTransition?.finished);
  await expect(content).toHaveCSS("view-transition-name", "none");

  const transitions = [
    async () => {
      await (await section(page, "Aulas")).click();
      await expect(page).toHaveURL(/\/aulas$/);
    },
    () => page.goBack({ waitUntil: "commit" }),
    () => page.goForward({ waitUntil: "commit" }),
  ];

  for (const navigate of transitions) {
    await navigate();
    await expect(root).toHaveAttribute("data-page-snapshots", /^(true,true|fallback)$/);
    await page.evaluate(() => document.activeViewTransition?.finished);
    await expect(content).toHaveCSS("view-transition-name", "none");

    if ((await root.getAttribute("data-page-snapshots")) === "fallback") {
      await expect(content).toHaveCSS("animation-name", "atlas-enter");
    }
  }
});
