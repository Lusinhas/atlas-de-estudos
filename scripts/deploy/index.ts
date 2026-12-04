import { resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { launchRemote, needsNode } from "./binding/launch";
import { installCalculations } from "./calculations";
import { installEditions } from "./editions";
import { message, options } from "./runtime";
import { reconcileWording } from "./wording";

async function main([command, ...args]: string[]) {
  if (
    args.includes("--help") ||
    args.includes("-h") ||
    ["--help", "-h"].includes(command ?? "")
  ) {
    console.log(
      "bun scripts/deploy/index.ts editions|calculations|wording " +
        "[--local|--remote] [--file-only|--dry-run] [--out CAMINHO] " +
        "[--database NOME] [--config ARQUIVO] [--persist-to CAMINHO]",
    );

    return;
  }

  if (!command || !["editions", "calculations", "wording"].includes(command)) {
    throw new Error("Selecione o comando editions, calculations ou wording.");
  }

  const config = options(args);

  if (needsNode(command, config)) {
    return launchRemote(fileURLToPath(import.meta.url), [command, ...args]);
  }

  switch (command) {
    case "wording":
      return reconcileWording(config);
    case "calculations":
      return installCalculations(config);
    case "editions":
      return installEditions(config);
  }
}

if (process.argv[1] && fileURLToPath(import.meta.url) === resolve(process.argv[1])) {
  try {
    await main(process.argv.slice(2));
  } catch (error) {
    console.error(message(error));
    process.exitCode = 1;
  }
}
