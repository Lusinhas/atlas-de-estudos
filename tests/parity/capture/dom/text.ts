import type { Locator } from "@playwright/test";

export async function visibleText(region: Locator) {
  const text = await region.evaluate((root) => {
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    const range = document.createRange();
    const words: string[] = [];
    let previous: DOMRect | undefined;

    for (let node = walker.nextNode(); node; node = walker.nextNode()) {
      const parent = node.parentElement;

      if (
        !parent ||
        parent.closest('[inert][aria-hidden="true"],style,script,template')
      ) {
        continue;
      }

      range.selectNodeContents(node);
      const boxes = range.getClientRects();
      const first = boxes[0];

      if (!first || getComputedStyle(parent).visibility !== "visible") {
        continue;
      }

      if (previous && first.top >= previous.bottom - 0.5) {
        words.push(" ");
      }

      words.push(node.textContent ?? "");
      previous = boxes[boxes.length - 1];
    }

    return words.join("");
  });

  return text.normalize("NFC").replace(/\s+/g, " ").trim();
}
