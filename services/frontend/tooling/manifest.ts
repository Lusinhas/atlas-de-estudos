import { createHash } from "node:crypto";
import { readFile, realpath } from "node:fs/promises";
import { isAbsolute, join, relative, resolve, sep } from "node:path";

export async function inventory(output: string, files: string[]) {
  const digest = createHash("sha256");
  let bytes = 0;

  for (const name of files) {
    const body = await readFile(join(output, name));
    digest.update("/" + name).update(body);
    bytes += body.byteLength;
  }

  return { cache: "atlas-leitor-" + digest.digest("hex").slice(0, 20), bytes };
}

export async function watchInputs(web: string, candidates: string[]) {
  const workspace = resolve(web, "../..");
  const files = new Set<string>();

  for (const name of new Set(candidates)) {
    if (name.startsWith("<") || name.startsWith("bun:")) {
      continue;
    }

    const file = await realpath(resolve(name));
    const path = relative(workspace, file);

    if (
      !isAbsolute(path) &&
      !path.startsWith(".." + sep) &&
      !path.split(sep).includes("node_modules")
    ) {
      files.add(file);
    }
  }

  return [...files].sort();
}
