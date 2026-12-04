import { readFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { launchRemote, needsNode } from "../../../../scripts/deploy/binding/launch";
import { deployR2 } from "../../../../scripts/deploy/objects";
import { options } from "../../../../scripts/deploy/runtime";

const [folder, ...args] = process.argv.slice(2);

if (!folder) {
  throw new Error("A pasta da mídia de teste é obrigatória.");
}

const config = options(args);

if (needsNode("editions", config)) {
  launchRemote(fileURLToPath(import.meta.url), [folder, ...args]);
} else {
  const assets = JSON.parse(readFileSync(join(folder, "assets.json"), "utf8"));
  await deployR2({ root: folder, assets }, config);
}
