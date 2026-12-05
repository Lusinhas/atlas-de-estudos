import { probe, report } from "~/platform/probe/flow";
import { origin } from "~/platform/probe/network";

async function run(value: string | undefined) {
  if (!value) {
    return report("disabled");
  }

  let address: string;
  try {
    address = origin(value);
    if (
      Bun.env.CI &&
      ["localhost", "127.0.0.1", "[::1]"].includes(new URL(address).hostname)
    ) {
      return report("configuration");
    }
  } catch {
    return report("configuration");
  }

  try {
    delete process.env.DEBUG;
    delete process.env.PWDEBUG;
    const { chromium } = await import("@playwright/test");
    const browser = await chromium.launch({
      executablePath: Bun.env.ATLAS_CHROMIUM || undefined,
      timeout: 15_000,
    });

    try {
      return await probe(browser, address, undefined, {
        email: Bun.env.ATLAS_PROBE_EMAIL,
        password: Bun.env.ATLAS_PROBE_PASSWORD,
      });
    } finally {
      await browser.close();
    }
  } catch {
    return report("failed");
  }
}

const result = await run(Bun.env.ATLAS_PROBE_ORIGIN);
console.log(JSON.stringify(result));
process.exitCode = { ok: 0, disabled: 0, failed: 1, restricted: 1, configuration: 2 }[
  result.status
];
