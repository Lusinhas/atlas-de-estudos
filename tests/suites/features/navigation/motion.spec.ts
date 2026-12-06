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

  await openMenu(page);
  const rail = page.getByRole("navigation", { name: "Seções de estudo" });
  const lessons = rail.getByRole("link", { name: "Aulas" });
  const marker = Promise.withResolvers<string[]>();
  await page.exposeFunction("measureSectionMarker", marker.resolve);
  await lessons.evaluate((link) => {
    window.navigation.addEventListener(
      "navigate",
      async () => {
        const cut = link.querySelector(".section-cut");
        if (!cut) {
          return;
        }

        getComputedStyle(cut).getPropertyValue("clip-path");
        await Promise.allSettled(
          cut.getAnimations().map((animation) => animation.finished),
        );
        Reflect.get(
          window,
          "measureSectionMarker",
        )([
          getComputedStyle(cut).clipPath,
          getComputedStyle(link).getPropertyValue("--section-bleed"),
          getComputedStyle(link).borderTopLeftRadius,
        ]);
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
      reduced ? "" : "scaleX(0.93)",
    ];
    await expect(measured.promise).resolves.toEqual(bar);
    if (!reduced) {
      const [clip, bleed, radius] = await marker.promise;
      expect(clip).toBe(`inset(0px ${bleed} round ${radius})`);
    }
  } finally {
    send.resolve();
    await visit;
  }

  await expect(page).toHaveURL(/\/aulas$/);
  await expect(page.getByRole("main")).not.toHaveAttribute("aria-busy", "true");
});

test("as seções deslizam na direção de leitura e respeitam movimento reduzido", async ({
  page,
}) => {
  const distance = (page.viewportSize()?.width ?? 1440) <= 720 ? 16 : 36;
  await page.addInitScript(() => {
    window.addEventListener("pagereveal", ({ viewTransition }) => {
      if (!viewTransition) {
        return;
      }

      void viewTransition.ready.then(() => {
        const root = document.documentElement;
        const arrival = getComputedStyle(root, "::view-transition-new(atlas-page)");
        const marker = document.querySelector(".sections .selected-face");
        if (!marker) {
          return;
        }

        const tab = getComputedStyle(marker);

        root.dataset.turn = [arrival.animationDuration, tab.transitionDuration].join(
          "|",
        );
      });
    });
  });
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/aulas?area=matematica");

  const navigation = page.getByRole("navigation", { name: "Seções de estudo" });

  await openMenu(page);
  await navigation.getByRole("link", { name: "Treinos" }).click();

  await expect.poll(() => movement(page)).toBe(`0.245s|0.245s|${distance}px`);
  const curve = "cubic-bezier(0.22, 0.78, 0.28, 1)";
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
  await expect.poll(() => previousSection(page)).toBe("none");
  expect(
    await page.evaluate(() => ({
      referrer: document.referrer,
      arrival: sessionStorage.getItem("atlas:arrival"),
    })),
  ).toEqual({ referrer: "", arrival: null });
  await openMenu(page);
  await expect(navigation.getByRole("link", { name: "Treinos" })).toBeInViewport();
  await navigation.getByRole("link", { name: "Aulas" }).click();

  await expect.poll(() => movement(page)).toBe(`0.245s|0.245s|-${distance}px`);
  await expect.poll(() => previousSection(page)).toBe("none");

  await page.emulateMedia({ reducedMotion: "reduce" });
  await openMenu(page);
  await navigation.getByRole("link", { name: "Treinos" }).click();

  await expect.poll(() => movement(page)).toBe(`0s|0s|${distance}px`);
});

async function openMenu(page: Page) {
  const control = page.getByLabel("Menu", { exact: true });
  if (await control.isVisible()) {
    await control.click();
  }
}

function previousSection(page: Page) {
  return page.evaluate(
    () =>
      getComputedStyle(document.documentElement, "::view-transition-old(atlas-page)")
        .display,
  );
}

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
        getComputedStyle(marker).transitionDuration,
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

    return {
      moving,
      horizontal,
      released: getComputedStyle(wrapper).overflowX,
      transform: getComputedStyle(main).transform,
    };
  });
  expect(layout).toEqual({
    moving: true,
    horizontal: false,
    released: "visible",
    transform: "none",
  });
});

test("a transição compõe o conteúdo só durante a troca de documento e o histórico", async ({
  page,
}) => {
  const distance = (page.viewportSize()?.width ?? 1440) <= 720 ? 16 : 36;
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
      await openMenu(page);
      await page
        .getByRole("banner")
        .getByRole("link", {
          name: "Sincronizar aparelhos",
          exact: true,
        })
        .click();
    },
    () => page.goBack({ waitUntil: "commit" }),
    () => page.goForward({ waitUntil: "commit" }),
  ];

  for (const [step, navigate] of transitions.entries()) {
    await navigate();
    await expect(root).toHaveAttribute(
      "data-page-snapshots",
      /^(false,true|fallback)$/,
    );
    await page.evaluate(() => document.activeViewTransition?.finished);
    await expect(content).toHaveCSS("view-transition-name", "none");
    await expect(root).toHaveCSS(
      "--arrival-offset",
      `${step === 1 ? -distance : distance}px`,
    );

    if ((await root.getAttribute("data-page-snapshots")) === "fallback") {
      await expect(content).toHaveCSS("animation-name", "atlas-arrive");
    }
  }
});
