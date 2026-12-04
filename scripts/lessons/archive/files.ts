import { execFileSync } from "node:child_process";
import { mkdirSync, mkdtempSync, renameSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";

export function entry(path: string, name: string): unknown {
  const raw = execFileSync("unzip", ["-p", resolve(path), name], {
    maxBuffer: 32 * 1024 * 1024,
  });

  return JSON.parse(raw.toString("utf8"));
}

export function archive(output: string, manifest: object, lessons: object[]) {
  const directory = mkdtempSync(join(tmpdir(), "atlas-lessons-"));
  const parent = dirname(resolve(output));

  mkdirSync(parent, { recursive: true });
  const staging = mkdtempSync(join(parent, ".atlas-lessons-"));
  const result = join(staging, "lessons.zip");

  try {
    mkdirSync(join(directory, "content"));
    writeFileSync(join(directory, "manifest.json"), JSON.stringify(manifest));
    writeFileSync(join(directory, "content/lessons.json"), JSON.stringify(lessons));
    execFileSync("zip", ["-qX", result, "manifest.json", "content/lessons.json"], {
      cwd: directory,
    });
    renameSync(result, resolve(output));
  } finally {
    rmSync(staging, { recursive: true, force: true });
    rmSync(directory, { recursive: true, force: true });
  }
}
