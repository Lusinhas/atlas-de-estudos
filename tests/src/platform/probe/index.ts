import { chromium } from "@playwright/test";
import { origin } from "./access";
import { probe, report } from "./session";

async function run(value: string | undefined) {
  if (!value) {
    return report("disabled");
  }

  let address: string;
  try {
    address = origin(value);
  } catch {
    return report("configuration");
  }

  try {
    const browser = await chromium.launch({
      executablePath: Bun.env.ATLAS_CHROMIUM || undefined,
      timeout: 15_000,
    });

    try {
      return await probe(browser, address);
    } finally {
      await browser.close();
    }
  } catch {
    return report("failed");
  }
}

const result = await run(Bun.env.ATLAS_PROBE_ORIGIN);
console.log(JSON.stringify(result));
process.exitCode = { ok: 0, disabled: 0, failed: 1, configuration: 2 }[result.status];
