import { expect, type Locator, type Page } from "@playwright/test";
import { signInManager } from "~/features/enrollment/manager";
import { test } from "~/platform/hosting/site";

test.use({ trace: "off", video: "off", screenshot: "off" });

test("um popover sem regras próprias entra e espera a saída antes de sumir", async ({
  page,
  site,
}) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto(`${site.origin}/aulas`);
  const probe = await plain(page, '<div popover id="sonda">Aviso</div>', "#sonda");

  expect(await toggle(probe, true)).toMatchObject({
    shown: true,
    running: expect.arrayContaining(["opacity", "translate"]),
  });
  await expect.poll(() => running(probe)).toBe(0);

  expect(await toggle(probe, false)).toEqual({
    shown: true,
    closing: true,
    running: expect.arrayContaining(["display", "opacity", "overlay", "translate"]),
  });
  await expect(probe).toBeHidden();
  await expect(probe).not.toHaveAttribute("data-closing");
});

test("o menu da conta desenrola na entrada e espera a saída antes de sumir", async ({
  page,
  site,
}) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await signInManager(page, site);
  await page.goto(`${site.origin}/aulas`);
  const menu = await openAccount(page);

  await expect(menu).toBeVisible();
  await expect.poll(() => running(menu)).toBe(0);
  expect(await toggle(menu, false)).toMatchObject({
    shown: true,
    running: expect.arrayContaining(["clip-path", "display", "opacity"]),
  });
  await expect(menu).toBeHidden();
});

test("um details sem classe anima a altura e a janela nativa sai ao fechar", async ({
  page,
  site,
}) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto(`${site.origin}/aulas`);
  const details = await plain(page, folding, "#dobra");
  const dialog = await plain(
    page,
    '<dialog id="janela"><p>Texto</p></dialog>',
    "#janela",
  );

  const height = await unfold(details);
  expect(height.first).toBeLessThan(height.final);

  await dialog.evaluate((node: HTMLDialogElement) => node.showModal());
  await expect.poll(() => running(dialog)).toBe(0);
  const closing = await dialog.evaluate((node: HTMLDialogElement) => {
    node.close();

    return getComputedStyle(node).display;
  });
  expect(closing).toBe("block");
  await expect(dialog).toBeHidden();
});

test("com movimento reduzido, popovers, detalhes e janelas mudam de imediato", async ({
  page,
  site,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto(`${site.origin}/aulas`);
  const probe = await plain(page, '<div popover id="sonda">Aviso</div>', "#sonda");
  const details = await plain(page, folding, "#dobra");

  expect(await toggle(probe, true)).toMatchObject({ shown: true, running: [] });
  expect(await toggle(probe, false)).toMatchObject({ shown: false, running: [] });

  const height = await unfold(details);
  expect(height.first).toBe(height.final);
});

test("pausar as animações congela os laços e recolhe o menu sem animar", async ({
  page,
  site,
}) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await signInManager(page, site);
  await page.goto(`${site.origin}/aulas`);
  const scrolling = () =>
    page.evaluate(() => getComputedStyle(document.documentElement).scrollBehavior);
  await page.getByRole("main").focus();
  expect(await scrolling()).toBe("smooth");
  await openAccount(page);
  await page.getByRole("button", { name: "Pausar animações" }).click();

  await expect(page.locator("html")).toHaveAttribute("data-motion", "paused");
  expect(await scrolling()).toBe("auto");
  const loop = await plain(page, '<div class="skeleton" id="laco"></div>', "#laco");
  const states = await loop.evaluate((node) =>
    node.getAnimations().map((animation) => animation.playState),
  );
  expect(states.length).toBeGreaterThan(0);
  expect(new Set(states)).toEqual(new Set(["paused"]));
  await expect(page.locator("#atlas")).toHaveCSS("transition-duration", "0s");
});

test("a navegação troca de página numa View Transition e a lista troca no lugar", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.addInitScript(recordTransitions);
  await page.goto("/aulas");
  await section(page, "Questões");

  await expect(page).toHaveURL(/\/questoes$/);
  await expect(page.locator("html")).toHaveAttribute("data-reveal", "transition");
  await page.waitForLoadState("networkidle");
  await page.evaluate(() => document.activeViewTransition?.finished);

  const search = page
    .locator("form[data-catalog-filter]")
    .getByRole("searchbox", { name: "Pesquisar" });
  await search.fill("zzzzinexistente");
  await search.press("Enter");

  await expect(page).toHaveURL(/busca=zzzzinexistente/);
  await expect
    .poll(() => page.locator("html").getAttribute("data-swaps"))
    .toBe("atlas-swap:atlas-swap-0,atlas-swap-1");
});

const folding =
  '<details id="dobra"><summary>Abrir</summary><p>Um</p><p>Dois</p><p>Três</p></details>';

async function plain(page: Page, markup: string, selector: string) {
  await page.evaluate(
    (html) => document.body.insertAdjacentHTML("beforeend", html),
    markup,
  );

  return page.locator(selector);
}

function toggle(target: Locator, open: boolean) {
  return target.evaluate((node: HTMLElement, show: boolean) => {
    if (show) {
      node.showPopover();
    } else {
      node.hidePopover();
    }

    const names = node
      .getAnimations()
      .filter((item) => item.playState === "running")
      .map((item) => (item as CSSTransition).transitionProperty)
      .sort();

    return {
      shown: getComputedStyle(node).display !== "none",
      ...(show ? {} : { closing: node.hasAttribute("data-closing") }),
      running: names,
    };
  }, open);
}

function running(target: Locator) {
  return target.evaluate(
    (node) =>
      node.getAnimations().filter((item) => item.playState === "running").length,
  );
}

function unfold(details: Locator) {
  return details.evaluate(async (node: HTMLDetailsElement) => {
    node.open = true;
    const first = Math.round(node.getBoundingClientRect().height);
    await new Promise((done) => setTimeout(done, 600));

    return { first, final: Math.round(node.getBoundingClientRect().height) };
  });
}

async function openAccount(page: Page) {
  if ((page.viewportSize()?.width ?? 1440) < 1024) {
    await page.getByRole("button", { name: "Abrir menu", exact: true }).click();
  }

  await page.locator(".side-user").click();

  return page.locator("#menu-conta");
}

async function section(page: Page, name: string) {
  if ((page.viewportSize()?.width ?? 1440) < 1024) {
    await page.getByRole("button", { name: "Abrir menu", exact: true }).click();
  }

  await page
    .getByRole("navigation", { name: "Seções de estudo" })
    .getByRole("link", { name, exact: true })
    .click();
}

function recordTransitions() {
  const root = () => document.documentElement;

  window.addEventListener("pagereveal", ({ viewTransition }) => {
    root().dataset.reveal = viewTransition ? "transition" : "none";
  });

  const start = document.startViewTransition?.bind(document);

  if (!start) {
    return;
  }

  document.startViewTransition = ((options: StartViewTransitionOptions) => {
    const transition = start(options);
    const types = Array.isArray(options?.types) ? options.types.join("+") : "";

    void transition.ready.then(
      () => {
        const names = document
          .getAnimations()
          .map((item) => (item.effect as KeyframeEffect).pseudoElement ?? "")
          .map(
            (pseudo) =>
              /^::view-transition-group\((atlas-swap-\d)\)$/.exec(pseudo)?.[1],
          )
          .filter(Boolean);

        root().dataset.swaps = `${types}:${[...new Set(names)].sort().join(",")}`;
      },
      (error: Error) => {
        root().dataset.swaps = `${types}:${error.name}`;
      },
    );

    return transition;
  }) as typeof document.startViewTransition;
}
