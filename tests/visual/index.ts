import { mkdir } from "node:fs/promises";
import { resolve } from "node:path";

import { chromium } from "@playwright/test";

import { photograph, session } from "./capture";
import { screens, viewports } from "./cases";
import { difference } from "./pixels";

const [before, after, ...names] = Bun.argv.slice(2);
if (!before || !after) {
  throw new Error("Informe a origem de referência e a origem candidata.");
}
const roots = [new URL(before), new URL(after)];
if (roots.some((root) => !["http:", "https:"].includes(root.protocol))) {
  throw new Error("Use endereços HTTP ou HTTPS.");
}

const output = resolve(
  import.meta.dir,
  "../../.atlas/visual",
  new Date().toISOString().replaceAll(":", "-"),
);
await mkdir(output, { recursive: true });
const browser = await chromium.launch({
  executablePath: Bun.env.ATLAS_CHROMIUM || undefined,
});
const report = [];

try {
  for (const [device, size] of Object.entries(viewports)) {
    const contexts = await Promise.all(roots.map(() => session(browser, size)));
    for (const [screen, path] of Object.entries(screens)) {
      if (names.length && !names.includes(screen)) {
        continue;
      }

      const prefix = `${output}/${device}-${screen}`;
      const files = [`${prefix}-reference.png`, `${prefix}-candidate.png`];
      const states = await Promise.all(
        roots.map((root, i) => photograph(contexts[i], new URL(path, root), files[i])),
      );
      const result = await difference(files[0], files[1], `${prefix}-diff.png`);
      report.push({ device, path, states, ...result });
      console.log(`${device} ${path}: ${result.changed}/${result.pixels} pixels`);
    }
    await Promise.all(contexts.map((context) => context.close()));
  }
} finally {
  await browser.close();
  await Bun.write(`${output}/report.json`, JSON.stringify(report, null, 2));
  console.log(output);
}
