import type { Locator, Page } from "@playwright/test";
import { type Side, selector, type Target } from "~/appearance/parity/states/action";

export type Gap = { name: string; before: Target; after: Target };
type Anchors = { before: Locator; after: Locator };

export async function compareGap(reference: Anchors, candidate: Anchors) {
  const [left, right] = await Promise.allSettled([
    distance(reference),
    distance(candidate),
  ]);
  if (left.status !== "fulfilled" || right.status !== "fulfilled") {
    return {
      issues: [left, right].flatMap((side, i) =>
        side.status === "rejected"
          ? [`${i ? "candidata" : "referência"}: ${side.reason}`]
          : [],
      ),
      pixels: null,
    };
  }

  const delta = right.value - left.value;
  const issues =
    Math.abs(delta) > 0.5
      ? [
          `distância vertical de ${left.value.toFixed(2)} px na referência e ${right.value.toFixed(2)} px na candidata (diferença de ${delta.toFixed(2)} px, limite 0,5 px)`,
        ]
      : [];

  return {
    issues,
    pixels: null,
    distance: { reference: left.value, candidate: right.value, delta },
  };
}

export function anchors(page: Page, side: Side, gap: Gap): Anchors {
  return {
    before: page.locator(selector(gap.before, side)),
    after: page.locator(selector(gap.after, side)),
  };
}

async function distance({ before, after }: Anchors) {
  for (const [name, anchor] of [
    ["inicial", before],
    ["final", after],
  ] as const) {
    await anchor.waitFor({ state: "visible", timeout: 5_000 });

    if ((await anchor.count()) !== 1) {
      throw new Error(`a âncora ${name} precisa identificar um único componente`);
    }
  }

  const next = await after.elementHandle({ timeout: 5_000 });
  try {
    return await before.evaluate((element, target) => {
      if (!target.isConnected || target === element) {
        throw new Error("as âncoras precisam identificar dois componentes distintos");
      }

      const first = element.getBoundingClientRect();
      const last = target.getBoundingClientRect();

      return last.top - first.bottom;
    }, next);
  } finally {
    await next.dispose();
  }
}
