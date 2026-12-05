import type { Locator } from "@playwright/test";
import { PNG } from "pngjs";

type Pair = { before: Locator; after: Locator };

export async function compareDivider(reference: Pair, candidate: Pair, prefix: string) {
  const [left, right] = await Promise.allSettled([
    strip(reference, `${prefix}-reference.png`),
    strip(candidate, `${prefix}-candidate.png`),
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

  const before = left.value;
  const after = right.value;
  if (before.width !== after.width) {
    return {
      issues: [`a largura da faixa mudou de ${before.width} para ${after.width} px`],
      pixels: null,
    };
  }

  const rowBytes = before.width * 4;
  const rows = Array.from(
    { length: Math.max(before.height, after.height) },
    (_, i) => i,
  ).filter(
    (i) =>
      !before.data
        .subarray(i * rowBytes, (i + 1) * rowBytes)
        .equals(after.data.subarray(i * rowBytes, (i + 1) * rowBytes)),
  );

  return {
    issues: rows.length
      ? [`a faixa da divisória mudou nas linhas ${rows.join(", ")}`]
      : [],
    pixels: null,
    divider: { reference: before.height, candidate: after.height, changedRows: rows },
  };
}

async function strip({ before, after }: Pair, path: string) {
  for (const anchor of [before, after]) {
    await anchor.waitFor({ state: "visible", timeout: 5_000 });
    if ((await anchor.count()) !== 1) {
      throw new Error("a divisória exige uma âncora em cada lado");
    }
  }

  const next = await after.elementHandle({ timeout: 5_000 });
  try {
    const bounds = await before.evaluate((element, target) => {
      const a = element.getBoundingClientRect();
      const b = target.getBoundingClientRect();
      const top = Math.round(a.bottom + scrollY) - 1;

      return {
        x: Math.round(a.left + scrollX),
        y: top,
        width: Math.round(a.width),
        height: Math.round(b.top + scrollY) + 1 - top,
      };
    }, next);

    if (bounds.width < 16 || bounds.height < 1 || bounds.height > 100) {
      throw new Error("a faixa entre as âncoras não contém uma divisória comparável");
    }

    const bytes = await before.page().screenshot({
      path,
      clip: { x: bounds.x, y: bounds.y, width: bounds.width, height: bounds.height },
      fullPage: true,
      scale: "css",
      animations: "disabled",
      caret: "hide",
    });
    const image = PNG.sync.read(bytes);
    if (image.width !== bounds.width || image.height !== bounds.height) {
      throw new Error("a captura da divisória foi recortada");
    }

    return image;
  } finally {
    await next.dispose();
  }
}
