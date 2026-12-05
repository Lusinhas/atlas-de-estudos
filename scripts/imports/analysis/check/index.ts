import { ImportCheck } from "./scope.ts";

export function rustImports(source: string, dependencies: string[]) {
  const crates = new Set(
    ["std", "core", "alloc", ...dependencies].map((name) => name.replaceAll("-", "_")),
  );

  const { issues } = new ImportCheck(source, crates);

  return issues.sort((left, right) => left.line - right.line);
}
