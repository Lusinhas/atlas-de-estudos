import { expect, type Page, type TestInfo } from "@playwright/test";

export async function layout(page: Page) {
  const metrics = await page.evaluate(() => {
    const root = document.documentElement;
    const nav = document.querySelector('nav[aria-label="Seções de estudo"]');
    const brand = document.querySelector('header a[href="/"]');

    return {
      width: root.scrollWidth,
      viewport: root.clientWidth,
      navTop: nav?.getBoundingClientRect().top ?? -1,
      brandBottom: brand?.getBoundingClientRect().bottom ?? Infinity,
    };
  });

  expect(metrics.width).toBeLessThanOrEqual(metrics.viewport + 1);
  expect(metrics.navTop).toBeGreaterThanOrEqual(metrics.brandBottom);
}

export async function photograph(page: Page, info: TestInfo, name: string) {
  await page.evaluate(() => document.fonts.ready.then(() => true));
  const buffer = await page.screenshot({
    fullPage: true,
    animations: "disabled",
    scale: "css",
  });
  expect(buffer.subarray(1, 4).toString()).toBe("PNG");
  expect(buffer.readUInt32BE(16)).toBe(page.viewportSize()?.width);

  await info.attach(name, { body: buffer, contentType: "image/png" });
}

export function luminance(color: string) {
  const channels = (color.match(/\d+(?:\.\d+)?/g) ?? []).slice(0, 3).map(Number);
  expect(channels).toHaveLength(3);
  const [r = 0, g = 0, b = 0] = channels.map((value) => {
    const channel = value / 255;

    return channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4;
  });

  return r * 0.2126 + g * 0.7152 + b * 0.0722;
}
