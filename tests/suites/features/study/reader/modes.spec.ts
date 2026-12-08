import { expect, type Locator, test } from "@playwright/test";
import { routes } from "~/features/rendering/routes";

test("a marca do modo acompanha a etapa escolhida em qualquer largura", async ({
  page,
}) => {
  await page.goto(routes.exemplos);
  const flow = page.getByRole("navigation", { name: "Modos da aula" });

  for (const width of [1440, 1280, 1024, 900, 700, 390, 320]) {
    await page.setViewportSize({ width, height: 900 });
    await page.evaluate(() => document.fonts.ready);
    await flow.getByRole("link", { name: "Teoria", exact: true }).click();
    const examples = flow.getByRole("link", {
      name: "Exemplos resolvidos",
      exact: true,
    });

    if (width === 700) {
      expect(await widthAtModeTransition(examples)).toBe(width);
    } else {
      await examples.click();
    }

    await expect.poll(() => aligned(flow)).toBe(true);
  }
});

test("a troca de modo não recarrega e volta pelo histórico", async ({ page }) => {
  await page.goto(routes.leitura);
  const flow = page.getByRole("navigation", { name: "Modos da aula" });
  await page.evaluate(() => Object.assign(window, { atlasSamePage: true }));

  await flow.getByRole("link", { name: "Exercícios", exact: true }).click();
  await expect(page).toHaveURL(/\?modo=exercicios$/);
  await expect(page.getByRole("region", { name: "Verificação da aula" })).toBeVisible();
  await page.goBack();
  await expect(flow.getByRole("link", { name: "Teoria", exact: true })).toHaveAttribute(
    "aria-current",
    "page",
  );
  expect(await page.evaluate(() => "atlasSamePage" in window)).toBe(true);
});

function aligned(flow: Locator) {
  return flow.evaluate((nav) => {
    const list = nav.querySelector("ol");
    const active = nav.querySelector("a[data-mode=exemplos][aria-current=page]");

    if (!list || !active || list.dataset.ink !== "ready") {
      return false;
    }

    const box = list.getBoundingClientRect();
    const step = active.getBoundingClientRect();
    const ink = getComputedStyle(list, "::before");
    const [x, y] = ink.translate.split(" ").map(Number.parseFloat);
    const page = document.documentElement;

    return (
      page.scrollWidth <= page.clientWidth + 1 &&
      nav.scrollWidth <= nav.clientWidth + 1 &&
      Math.abs(box.left + list.clientLeft + x - step.left) < 0.5 &&
      Math.abs(box.top + list.clientTop + (y || 0) - step.top) < 0.5 &&
      Math.abs(Number.parseFloat(ink.width) - step.width) < 0.5 &&
      Math.abs(Number.parseFloat(ink.height) - step.height) < 0.5
    );
  });
}

async function widthAtModeTransition(tab: Locator) {
  return tab.evaluate(async (link: HTMLAnchorElement) => {
    link.click();
    await new Promise<void>((resolve) => requestAnimationFrame(() => resolve()));

    const surface = document.querySelector(".st-pages");
    const arrival = surface?.getAnimations().find((animation) => animation.id === "");
    if (!arrival) {
      throw new Error("A apresentação precisa animar a mudança de modo.");
    }

    arrival.pause();
    arrival.currentTime = 0;
    const width = document.documentElement.scrollWidth;
    arrival.play();

    return width;
  });
}
