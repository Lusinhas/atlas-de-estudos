import { expect, type Locator, type Page, test } from "@playwright/test";
import { routes } from "~/features/rendering/routes/routes";

interface Swap {
  types: string[];
  main: string;
}

interface Swaps {
  atlasSwaps: Swap[];
  atlasSwapped?: Promise<void>;
}

test("o tamanho do texto troca com uma transição cruzada fora do menu", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto(routes.leitura);
  await recordSwaps(page);
  const prose = page.locator(".st-paper").first();
  const before = await prose.evaluate((node) => getComputedStyle(node).fontSize);

  await page.getByRole("button", { name: "Tamanho do texto" }).click();
  const sizes = page.getByRole("group", { name: "Tamanho do texto" });
  await settle(page.locator(".st-size-menu"));
  await sizes.getByRole("button", { name: "Texto amplo" }).click();

  await expect.poll(() => swaps(page)).toHaveLength(1);
  const [swap] = await swaps(page);
  expect(swap.types).toEqual(["atlas-swap"]);
  expect(swap.main).toBe("none");
  await expect(sizes.getByRole("button", { name: "Texto amplo" })).toHaveAttribute(
    "aria-pressed",
    "true",
  );
  await expect(prose).not.toHaveCSS("font-size", before);
  await swapped(page);

  await page.emulateMedia({ reducedMotion: "reduce" });
  await sizes.getByRole("button", { name: "Texto compacto" }).click();
  await expect(sizes.getByRole("button", { name: "Texto compacto" })).toHaveAttribute(
    "aria-pressed",
    "true",
  );
  expect(await swaps(page)).toHaveLength(1);
  await page.reload();
  await expect(page.locator(".st-reader")).toHaveAttribute("data-size", "0");
});

function recordSwaps(page: Page) {
  return page.evaluate(() => {
    const start = document.startViewTransition.bind(document);
    const records: Swap[] = [];

    Object.assign(window, { atlasSwaps: records });
    document.startViewTransition = ((options: StartViewTransitionOptions) => {
      const transition = start(options);
      Object.assign(window, { atlasSwapped: transition.finished });
      void transition.ready.then(() => {
        const main = document.querySelector("main") as HTMLElement;
        const types = [...(options.types ?? [])];

        records.push({ types, main: getComputedStyle(main).viewTransitionName });
      });

      return transition;
    }) as typeof document.startViewTransition;
  });
}

function swaps(page: Page) {
  return page.evaluate(() => (window as unknown as Swaps).atlasSwaps);
}

function swapped(page: Page) {
  return page.evaluate(() => (window as unknown as Swaps).atlasSwapped);
}

function settle(menu: Locator) {
  return menu.evaluate((element) =>
    Promise.allSettled(element.getAnimations().map((motion) => motion.finished)),
  );
}
