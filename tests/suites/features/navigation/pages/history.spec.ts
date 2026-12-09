import { expect, test } from "@playwright/test";
import { section } from "~/features/navigation/loading/pace";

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
