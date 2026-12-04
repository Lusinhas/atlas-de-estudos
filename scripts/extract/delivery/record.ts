import { createHash } from "node:crypto";
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import workspace from "../../../package.json";

import { absent, fingerprint, format, type Identity } from "../archive";
import type { Job } from "../command";

export interface Summary {
  id: string;
  extracted: number;
  expected?: number;
  withAnswers: number;
  annulled: number;
  figures: number;
  warnings: number;
  directory: string;
  revision: string;
}

export async function codeVersion() {
  const parser = createHash("sha256");
  const reader = createHash("sha256");
  const root = join(import.meta.dir, "..");
  const paths = [...new Bun.Glob("**/*.ts").scanSync(root)].sort();
  const runtime = [
    workspace.devDependencies.mupdf,
    workspace.devDependencies.sharp,
    format,
  ].join("/");

  for (const path of paths) {
    const bytes = await readFile(join(root, path));
    parser.update(path).update(bytes);

    if (path.startsWith("pdf/") || path.startsWith("model/")) {
      reader.update(path).update(bytes);
    }
  }

  return {
    parser: parser.update(runtime).digest("hex"),
    reader: reader.update(runtime).digest("hex"),
  };
}

export function revision(job: Job, hashes: string[], known: Identity[]) {
  const { pdf, key, catalog, ...config } = job;

  return createHash("sha256")
    .update(JSON.stringify([config, hashes, known]))
    .digest("hex")
    .slice(0, 24);
}

export async function previous(base: string, expected: string) {
  try {
    const item: Summary = await Bun.file(
      join(base, ".runs", `${expected}.json`),
    ).json();

    if (item.revision !== expected || !/^run-[a-zA-Z0-9_-]+$/.test(item.directory)) {
      return;
    }

    const path = join(base, item.directory);
    const manifest = await Bun.file(join(path, "manifest.json")).json();

    if (
      manifest?.revision !== expected ||
      !manifest.files ||
      typeof manifest.files !== "object"
    ) {
      return;
    }

    for (const [filename, checksum] of Object.entries(manifest.files)) {
      if (
        !/^(?:media\/[a-f\d]{24}\.webp|questions\.ndjson|evidence\.json)$/.test(
          filename,
        )
      ) {
        return;
      }

      if ((await fingerprint(join(path, filename))) !== checksum) {
        return;
      }
    }

    if (manifest.files["questions.ndjson"] && manifest.files["evidence.json"]) {
      return item;
    }
  } catch (cause) {
    if (!(absent(cause) || cause instanceof SyntaxError)) {
      throw cause;
    }
  }
}
