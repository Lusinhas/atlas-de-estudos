import { cpSync, mkdirSync, symlinkSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import type { Deployment } from "../fixtures";
import type { external } from "./source";

export function isolatedCatalog(job: Deployment, sample?: ReturnType<typeof external>) {
  const project = resolve(import.meta.dir, "../../..");
  const cwd = join(job.root, "import");
  const data = join(cwd, "services", "api", "data");

  for (const module of ["deploy", "cloudflare"]) {
    cpSync(join(project, "scripts", module), join(cwd, "scripts", module), {
      recursive: true,
    });
  }

  for (const name of ["packages", "node_modules"]) {
    symlinkSync(join(project, name), join(cwd, name), "dir");
  }

  writeFileSync(join(cwd, "package.json"), JSON.stringify({ type: "module" }));
  mkdirSync(join(data, "calculations"), { recursive: true });
  mkdirSync(join(data, "models"), { recursive: true });
  writeFileSync(join(data, "totals.json"), "[]");
  mkdirSync(join(data, "transcripts", "media"), { recursive: true });
  writeFileSync(join(data, "transcripts", "media", "manifest.json"), "[]");
  writeFileSync(
    join(data, "booklets.json"),
    JSON.stringify({
      institutions: [],
      subjects: [],
      files: [],
      essays: [],
      moves: [],
      createdAt: "2026-01-01T00:00:00Z",
    }),
  );

  if (sample) {
    const record = {
      ...sample.review,
      solution: { before: sample.older, original: sample.proposed },
    };

    writeFileSync(join(data, "transcripts", "sample.json"), JSON.stringify([record]));
  }

  return cwd;
}
