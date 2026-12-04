import { expect, type Locator } from "@playwright/test";

export async function inside(card: Locator, selector = "img.art") {
  const illustration = card.locator(selector);
  await illustration.scrollIntoViewIfNeeded();
  await expect
    .poll(() =>
      illustration.evaluate((node) =>
        node instanceof HTMLImageElement ? node.naturalWidth : node.clientWidth,
      ),
    )
    .toBeGreaterThan(0);
  await card.evaluate(async (node) => {
    const animations = node.getAnimations({ subtree: true });

    await Promise.all(
      animations.map((animation) => animation.finished.catch(() => {})),
    );
  });
  const geometry = await card.evaluate(measure, selector);
  const caption = geometry.title;

  expect(geometry.width, caption).toBeGreaterThan(0);
  expect(geometry.height, caption).toBeGreaterThan(0);
  expect(geometry.padding, caption).toBeGreaterThanOrEqual(-0.5);
  expect(geometry.distance, caption).toBeGreaterThanOrEqual(-0.5);
}

function measure(card: Element, selector: string) {
  const image = card.querySelector(selector);
  const panel = image?.parentElement;
  const title = card.querySelector("h1, h2, h3, strong");

  if (!image || !panel || !title) {
    throw new Error("Cartão sem ilustração, painel ou título.");
  }

  const art = image.getBoundingClientRect();
  const frame = panel.getBoundingClientRect();
  const label = title.getBoundingClientRect();

  return {
    title: title.textContent,
    width: art.width,
    height: art.height,
    padding: Math.min(
      art.left - frame.left,
      frame.right - art.right,
      art.top - frame.top,
      frame.bottom - art.bottom,
    ),
    distance: Math.max(
      label.top - art.bottom,
      art.top - label.bottom,
      label.left - art.right,
      art.left - label.right,
    ),
  };
}
