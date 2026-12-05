import { spawn } from "node:child_process";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

import { hasDatabase } from "../../inputs";
import { workerd } from "./paths";
import { prepare } from "./prepare";

export async function run(serve: boolean) {
  if (!hasDatabase) {
    console.log(
      "Testes de sistema ignorados. A pasta packages/database/data está ausente.",
    );

    return;
  }

  const directory = mkdtempSync(join(tmpdir(), "atlas-system-"));

  try {
    await prepare(directory, serve);
    await execute(directory, "test");

    if (serve) {
      await execute(directory, "serve");
    }
  } finally {
    rmSync(directory, { recursive: true, force: true });
  }
}

function execute(cwd: string, mode: "test" | "serve") {
  const args = [mode, "--experimental", mode + ".capnp"];

  return new Promise<void>((resolve, reject) => {
    const child = spawn(workerd, args, { cwd, stdio: "inherit" });
    const stop = () => child.kill("SIGTERM");
    process.once("SIGTERM", stop);
    process.once("SIGINT", stop);
    child.once("error", reject);
    child.once("close", (code, signal) => {
      process.off("SIGTERM", stop);
      process.off("SIGINT", stop);

      if (code === 0 || (mode === "serve" && signal === "SIGTERM")) {
        resolve();
      } else {
        reject(new Error("workerd " + mode + " encerrou com " + (signal ?? code)));
      }
    });
  });
}

if (import.meta.main) {
  await run(process.argv.includes("--serve"));
}
