import { resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { launchRemote, needsNode } from "./binding/launch";
import { installCalculations } from "./calculations";
import { deployD1 } from "./database";
import { installEditions } from "./editions";
import { deployR2 } from "./objects";
import { loadMedia, loadPackage, message, options } from "./runtime";
import { verify, verifyMedia } from "./verify";
import { reconcileWording } from "./wording";

async function main([command, ...args]: string[]) {
  if (
    args.includes("--help") ||
    args.includes("-h") ||
    ["--help", "-h"].includes(command ?? "")
  ) {
    console.log(
      "bun scripts/deploy/index.ts d1|r2|verify|editions|calculations|wording [--local|--remote] " +
        "[--file-only|--dry-run] [--out CAMINHO] " +
        "[--database NOME] [--config ARQUIVO] [--persist-to CAMINHO] " +
        "[--editions] [--replace] [--sample N] [--limit N] [--concurrency N] [--skip-d1] " +
        "[--skip-r2]\n" +
        "O destino padrão é remoto. --local usa o estado do Worker local.\n" +
        "d1 confere a identidade de todos os registros antes da carga.\n" +
        "d1 --replace remove as chaves ausentes das tabelas do acervo após a carga.\n" +
        "verify --dry-run confere os NDJSON gerados e os arquivos locais da fonte.",
    );

    return;
  }

  if (
    !command ||
    !["d1", "r2", "verify", "editions", "calculations", "wording"].includes(command)
  ) {
    throw new Error(
      "Selecione o comando d1, r2, verify, editions, calculations ou wording.",
    );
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
    case "r2":
      return deployR2(loadMedia(), config);
    case "verify":
      return config["skip-d1"]
        ? verifyMedia(loadMedia(), config)
        : verify(loadPackage(), config);
    case "d1":
      return deployD1(loadPackage(), config);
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
