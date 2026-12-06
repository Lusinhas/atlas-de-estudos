import type { Locator, Page } from "@playwright/test";
import type { Box } from "~/appearance/raster/measure";

const oldLink = 'header a.utility.sync[href="/sincronizar"]';
const newLink = 'header .mast-tools a.devices[href="/sincronizar"]';
const approvedPath =
  "M3.8 9.7a8.4 8.4 0 0 1 14.5-3.9L21 8.9m0-5.6v5.6h-5.6M20.2 14.3a8.4 8.4 0 0 1-14.5 3.9L3 15.1m0 5.6v-5.6h5.6";

export async function mobileShortcut(reference: Page, candidate: Page) {
  const width = reference.viewportSize()?.width;
  if (
    !width ||
    width > 720 ||
    candidate.viewportSize()?.width !== width ||
    new URL(reference.url()).pathname !== new URL(candidate.url()).pathname
  ) {
    return;
  }

  const [left, right] = await Promise.all([
    measure(reference.locator(oldLink)),
    measure(candidate.locator(newLink)),
  ]);
  if (
    !left ||
    !right ||
    left.width <= 39 ||
    right.width !== 39 ||
    left.height !== 39 ||
    right.height !== 39 ||
    left.y !== right.y
  ) {
    return;
  }

  const x = Math.floor(Math.min(left.start, right.start));
  const y = Math.floor(left.y);
  const area: Box = {
    x,
    y,
    width: Math.ceil(Math.max(left.end, right.end)) - x,
    height: Math.ceil(left.y + left.height + 3) - y,
  };
  return { reference, area };
}

async function measure(link: Locator) {
  if ((await link.count()) !== 1) return;
  return link.evaluate((node) => {
    const notebook = node.parentElement?.querySelector('a[href="/caderno"]');
    if (
      !notebook ||
      node.getAttribute("aria-label") !== "Sincronizar aparelhos" ||
      !node.querySelector("svg path")
    )
      return null;
    const box = node.getBoundingClientRect();
    const neighbor = notebook.getBoundingClientRect();
    if (!neighbor.width || Math.abs(neighbor.top - box.top) > 1) return null;
    return {
      start: Math.min(box.left, neighbor.left) + scrollX,
      end: Math.max(box.right, neighbor.right) + scrollX,
      y: box.top + scrollY,
      width: box.width,
      height: box.height,
    };
  });
}

export async function withMobileShortcut<T>(page: Page, compare: () => Promise<T>) {
  const sheet = await page.evaluateHandle(
    ({ selector, path }) => {
      const sheet = new CSSStyleSheet();
      sheet.replaceSync(`
      ${selector} { width:39px!important; padding:0!important }
      ${selector} .utilityLabel { display:none!important }
      ${selector} svg { width:19px!important; height:19px!important }
      ${selector} svg path { d:path('${path}')!important; stroke-width:1.7!important }
    `);
      document.adoptedStyleSheets = [...document.adoptedStyleSheets, sheet];
      return sheet;
    },
    { selector: oldLink, path: approvedPath },
  );
  let restored = false;
  let result: T;
  try {
    result = await compare();
  } finally {
    try {
      restored = await sheet.evaluate((sheet) => {
        const styles = document.adoptedStyleSheets;
        const applied = styles.includes(sheet);
        document.adoptedStyleSheets = styles.filter((item) => item !== sheet);
        return applied;
      });
    } finally {
      await sheet.dispose();
    }
  }

  return restored ? result : undefined;
}
