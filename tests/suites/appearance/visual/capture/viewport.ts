import type { Page } from "@playwright/test";

export function viewport(page: Page, position: { ratio: number } | { top: number }) {
  return page.evaluate(async (target) => {
    await document.fonts.ready;
    const root = document.documentElement;
    const top =
      "top" in target ? target.top : target.ratio * (root.scrollHeight - innerHeight);
    scrollTo({ top: Math.round(top), behavior: "instant" });

    await new Promise<void>((done) =>
      requestAnimationFrame(() => requestAnimationFrame(() => done())),
    );
    const visible = [...document.images].filter((image) => {
      const rect = image.getBoundingClientRect();
      return rect.width && rect.height && rect.top < innerHeight && rect.bottom > 0;
    });
    await Promise.allSettled(visible.map((image) => image.decode()));

    return {
      images: visible.map((image) => ({
        source: image.currentSrc || image.src,
        description: image.alt,
        loaded: image.complete && image.naturalWidth > 0,
      })),
      overflow: root.scrollWidth > innerWidth + 1,
      next:
        scrollY + innerHeight < root.scrollHeight - 1 ? scrollY + innerHeight : null,
    };
  }, position);
}
