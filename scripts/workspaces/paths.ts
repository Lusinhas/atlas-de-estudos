import { existsSync, readdirSync } from "node:fs";
import { join } from "node:path";

export function workspacePaths() {
  const paths = new Map<string, string>();

  for (const root of ["packages", "services"]) {
    for (const entry of readdirSync(root, { withFileTypes: true })) {
      const path = join(root, entry.name);

      if (entry.isDirectory() && existsSync(join(path, "package.json"))) {
        paths.set(entry.name, path);
      }
    }
  }

  return paths;
}
