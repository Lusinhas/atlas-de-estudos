import { join, resolve } from "node:path";

const root = resolve(import.meta.dir, "../../..");

export function paths(args: string[]) {
  const [archive, source, output] = args;

  return {
    archive: resolve(archive ?? join(root, "../Atlas-de-Estudos/src/data")),
    source: resolve(source ?? join(root, "../atlas-content-source")),
    output: resolve(output ?? join(root, "packages/database/data/study.sql")),
  };
}
