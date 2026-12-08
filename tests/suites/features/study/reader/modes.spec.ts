import { expect, type Locator, test } from "@playwright/test";
import { routes } from "~/features/rendering/routes";

test("a seleção acompanha a etapa escolhida em qualquer largura", async ({ page }) => {
  await page.goto(routes.exemplos);
  const trail = page.getByRole("navigation", { name: "Etapas da aula" });

  for (const width of [1440, 1280, 1024, 900, 700, 390, 320]) {
    await page.setViewportSize({ width, height: 900 });
    await page.evaluate(() => document.fonts.ready);
    await trail.getByRole("link", { name: /^Teoria\b/ }).click();
    const examples = trail.getByRole("link", { name: /^Exemplos\b/ });

    if (width === 700) {
      expect(await widthAtStageTransition(examples)).toBe(width);
    } else {
      await examples.click();
    }

    await expect.poll(() => aligned(trail)).toBe(true);
  }
});

test("a troca de etapa não recarrega e volta pelo histórico", async ({ page }) => {
  await page.goto(routes.leitura);
  const trail = page.getByRole("navigation", { name: "Etapas da aula" });
  await page.evaluate(() => Object.assign(window, { atlasSamePage: true }));

  await trail.getByRole("link", { name: /^Exercícios\b/ }).click();
  await expect(page).toHaveURL(/\?modo=exercicios$/);
  await expect(page.getByRole("region", { name: "Verificação da aula" })).toBeVisible();
  await page.goBack();
  await expect(trail.getByRole("link", { name: /^Teoria\b/ })).toHaveAttribute(
    "aria-current",
    "step",
  );
  expect(await page.evaluate(() => "atlasSamePage" in window)).toBe(true);
});

test("o rodapé da etapa avança e leva o foco ao começo da etapa seguinte", async ({
  page,
}) => {
  await page.goto(routes.leitura);
  const stage = page.getByRole("region", { name: /Etapa 1 de 4/ });
  const next = stage.getByRole("link", { name: "Próxima etapa: Exemplos" });

  await expect(stage.getByRole("button", { name: "Anterior" })).toBeDisabled();
  await next.click();
  await expect(page).toHaveURL(/\?modo=exemplos$/);

  const label = page.locator("#etapa-atual");

  await expect(label).toHaveText(/Etapa 2 de 4.*Exemplos/);
  await expect(label).toBeFocused();
  await expect
    .poll(() => label.evaluate((element) => element.getBoundingClientRect().top))
    .toBeGreaterThanOrEqual(0);
  await page.getByRole("link", { name: "Anterior" }).click();
  await expect(page).not.toHaveURL(/modo=/);
});

function aligned(trail: Locator) {
  return trail.evaluate((nav) => {
    const list = nav.querySelector("ol");
    const active = nav.querySelector<HTMLElement>("li[data-mode=exemplos]");

    if (!list || !active || list.dataset.ink !== "ready") {
      return false;
    }

    const ink = getComputedStyle(list, "::before");
    const [x, y] = ink.translate.split(" ").map(Number.parseFloat);
    const page = document.documentElement;

    return (
      active.querySelector("a")?.getAttribute("aria-current") === "step" &&
      page.scrollWidth <= page.clientWidth + 1 &&
      Math.abs((x || 0) - active.offsetLeft) < 0.5 &&
      Math.abs((y || 0) - active.offsetTop) < 0.5 &&
      Math.abs(Number.parseFloat(ink.width) - active.offsetWidth) < 0.5 &&
      Math.abs(Number.parseFloat(ink.height) - active.offsetHeight) < 0.5
    );
  });
}

async function widthAtStageTransition(link: Locator) {
  return link.evaluate(async (element: HTMLAnchorElement) => {
    element.click();
    await new Promise<void>((resolve) => requestAnimationFrame(() => resolve()));

    const surface = document.querySelector(".st-stage-body");
    const arrival = surface?.getAnimations().find((animation) => animation.id === "");

    if (!arrival) {
      throw new Error("A apresentação precisa animar a troca de etapa.");
    }

    arrival.pause();
    arrival.currentTime = 0;
    const width = document.documentElement.scrollWidth;
    arrival.play();

    return width;
  });
}
