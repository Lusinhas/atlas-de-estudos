import type { Locator, Page } from "@playwright/test";
import { withReferenceStyle } from "~/appearance/approved/footer";
import { insertCredits, links } from "./links";

export async function homeCredits(reference: Page, candidate: Page) {
  if ([reference, candidate].some((page) => new URL(page.url()).pathname !== "/")) {
    return;
  }

  const original = reference.locator("main .aboutContent");
  const current = candidate.locator("main .faq-items > details + small:last-child");
  const last = original.locator(":scope > details:last-child");
  if ((await last.count()) !== 1 || (await current.count()) !== 1) {
    return;
  }

  const actual = await current
    .locator(":scope > a")
    .evaluateAll((anchors) =>
      anchors.map((a) => [a.textContent?.trim(), a.getAttribute("href")]),
    );
  if (JSON.stringify(actual) !== JSON.stringify(links)) {
    return;
  }

  const top = await last.evaluate((node) =>
    Math.floor(node.getBoundingClientRect().bottom + scrollY),
  );
  return { original, top };
}

export async function withHomeCredits<T>(target: Locator, compare: () => Promise<T>) {
  const inserted = await target.evaluateHandle(insertCredits, links);
  try {
    return await withReferenceStyle(target, "padding-bottom", "0px", compare);
  } finally {
    try {
      await inserted.evaluate((element) => element.remove());
    } finally {
      await inserted.dispose();
    }
  }
}
