import { mkdir } from "node:fs/promises";
import { resolve } from "node:path";

import { chromium } from "@playwright/test";

import { photograph, session } from "./capture";
import { screens, viewports } from "./cases";
import { difference } from "./pixels";
import { problems, selection } from "./review";

const [before, after, ...options] = Bun.argv.slice(2);
const { pages, position, scrollRatio } = selection(options, screens);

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

    for (const [screen, path] of pages) {
      const prefix = `${output}/${device}-${screen}`;
      const files = [`${prefix}-reference.png`, `${prefix}-candidate.png`];
      const states = await Promise.all(
        roots.map((root, i) =>
          photograph(contexts[i], new URL(path, root), files[i], scrollRatio),
        ),
      );
      const result = await difference(files[0], files[1], `${prefix}-diff.png`);
      const issues = states.flatMap((state, i) =>
        problems(state, screen).map(
          (issue) => `${i ? "candidata" : "referência"}: ${issue}`,
        ),
      );

      if (states[0].heading.join(" ") !== states[1].heading.join(" ")) {
        issues.push("o título da candidata difere do título da referência");
      }

      if (issues.length) {
        console.error(`${device} ${path}: ${issues.join(", ")}`);
        process.exitCode = 1;
      }

      report.push({ device, path, position, states, issues, ...result });
      console.log(`${device} ${path}: ${result.changed}/${result.pixels} pixels`);
    }

    await Promise.all(contexts.map((context) => context.close()));
  }
} finally {
  await browser.close();
  await Bun.write(`${output}/report.json`, JSON.stringify(report, null, 2));
  console.log(output);
}
