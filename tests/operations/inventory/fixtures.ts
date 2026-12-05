import { Database } from "bun:sqlite";
import { createHash } from "node:crypto";
import { existsSync, mkdirSync, rmSync, symlinkSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import type { Asset } from "../../../packages/database/src/source";
import { type Deployment, writeSource } from "../fixtures";
import { isolatedCatalog } from "../history/catalog";

function asset(body: string): Asset {
  const hash = createHash("sha256").update(body).digest("hex").slice(0, 24);

  return {
    key: `media/${hash}.webp`,
    bytes: Buffer.byteLength(body),
    sourcePath: hash,
    mime: "image/webp",
    alt: "Figura",
  };
}

export function mediaProject(job: Deployment) {
  const root = join(job.root, "import");
  const api = join(root, "services/api");
  const modules = join(api, "node_modules");
  const media = join(api, "data/transcripts/media");
  writeSource(job.archive);

  if (!existsSync(modules)) {
    isolatedCatalog(job);
    symlinkSync(
      resolve(import.meta.dir, "../../../services/api/node_modules"),
      modules,
      "dir",
    );
    rmSync(media, { recursive: true });
    symlinkSync(job.archive.root, media, "dir");
  }

  return root;
}

export function mediaFiles(job: Deployment, bodies: string[]) {
  mkdirSync(job.archive.root, { recursive: true });
  job.archive.assets = bodies.map((body) => {
    const entry = asset(body);
    writeFileSync(join(job.archive.root, entry.sourcePath), body);

    return entry;
  });

  return job.archive.assets;
}

export function mediaRecords(persist: string) {
  const paths = new Bun.Glob("**/miniflare-D1DatabaseObject/*.sqlite").scanSync({
    cwd: persist,
    absolute: true,
  });

  for (const file of paths) {
    using db = new Database(file, { readonly: true });

    if (!db.query("SELECT name FROM sqlite_schema WHERE name='assets'").get()) {
      continue;
    }

    return {
      file,
      published: db.query("SELECT key,object_key AS location FROM assets").all() as {
        key: string;
        location: string;
      }[],
      intents: db.query("SELECT key,location,abandoned FROM asset_uploads").all() as {
        key: string;
        location: string;
        abandoned: number;
      }[],
    };
  }

  throw new Error("Falta o banco D1 local da fixture.");
}
