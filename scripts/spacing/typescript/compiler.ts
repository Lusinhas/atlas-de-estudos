import { createRequire } from "node:module";

import { Spacing } from "../source/index.ts";
import { type CompilerAst, inspect, type Node } from "./syntax.ts";

const manifest = new URL("../../../services/web/package.json", import.meta.url);
const resolve = createRequire(manifest);
const { API } = await import(resolve.resolve("typescript/unstable/sync"));
const ast: CompilerAst = await import(resolve.resolve("typescript/unstable/ast"));

export function scriptSpacing(files: string[]): Map<string, Spacing> {
  const result = new Map<string, Spacing>();
  if (files.length === 0) {
    return result;
  }

  const api = new API();
  try {
    const snapshot = api.updateSnapshot({ openFiles: files });
    try {
      for (const file of files) {
        const project = snapshot.getDefaultProjectForFile(file);
        const source: Node | undefined = project?.program.getSourceFile(file);
        if (!source || source.text === undefined) {
          throw new Error(`TypeScript did not parse ${file}.`);
        }

        const spacing = new Spacing(source.text);
        inspect(ast, source, source, spacing);
        result.set(file, spacing);
      }
    } finally {
      snapshot.dispose();
    }
  } finally {
    api.close();
  }

  return result;
}
