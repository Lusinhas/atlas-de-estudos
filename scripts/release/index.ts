import { resolve } from "node:path";
import { parseArgs } from "node:util";

import { settings } from "../cloudflare/settings";
import { releaseSteps } from "./steps";

const root = resolve(import.meta.dir, "../..");

async function release() {
  const { values } = parseArgs({
    args: process.argv.slice(2),
    options: {
      "dry-run": { type: "boolean" },
      help: { type: "boolean", short: "h" },
    },
  });

  if (values.help) {
    console.log("bun run deploy [--dry-run]");

    return;
  }

  const { id } = settings(root, { ...process.env });
  const steps = releaseSteps(Boolean(values["dry-run"]), Boolean(id));

  for (const step of steps) {
    const child = Bun.spawn([process.execPath, "run", ...step], {
      cwd: root,
      stdio: ["inherit", "inherit", "inherit"],
    });
    const status = await child.exited;

    if (status !== 0) {
      process.exitCode = status;

      return;
    }
  }
}

if (import.meta.main) {
  await release();
}
