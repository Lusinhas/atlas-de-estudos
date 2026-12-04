import { spawnSync } from "node:child_process";
import type { Options } from "../runtime/options";

export function needsNode(command: string, options: Options) {
  if (!process.versions.bun || options.local || options.dry) {
    return false;
  }

  return (
    command === "r2" ||
    command === "editions" ||
    (command === "verify" && !options["skip-r2"])
  );
}

export function launchRemote(entry: string, args: string[]) {
  if (process.env.ATLAS_R2_NODE === "1") {
    throw new Error(
      "O executável node precisa apontar para uma instalação do Node.js.",
    );
  }

  const child = spawnSync(
    "node",
    ["--import", import.meta.resolve("tsx"), entry, ...args],
    {
      stdio: "inherit",
      env: { ...process.env, ATLAS_R2_NODE: "1" },
    },
  );

  if (child.error) {
    throw new Error("Não foi possível iniciar o Node.js para acessar o R2 remoto.", {
      cause: child.error,
    });
  }

  process.exitCode = child.status ?? 1;
}
