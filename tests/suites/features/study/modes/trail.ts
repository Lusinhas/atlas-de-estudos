import type { Locator } from "@playwright/test";

export function aligned(trail: Locator) {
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

export async function widthAtStageTransition(link: Locator) {
  return link.evaluate(async (element: HTMLAnchorElement) => {
    element.click();
    await new Promise<void>((resolve) => requestAnimationFrame(() => resolve()));

    const surface = document.querySelector(".st-stage-body");
    const arrival = surface
      ?.getAnimations()
      .find((animation) => animation.id === "atlas-reader");

    const sizing = surface?.getAnimations().some((item) => item.id === "atlas-size");

    if (!sizing || !arrival) {
      throw new Error("A etapa deve deslizar e ajustar a altura na mesma troca.");
    }

    arrival.pause();
    arrival.currentTime = 0;
    const width = document.documentElement.scrollWidth;
    arrival.play();

    return width;
  });
}
