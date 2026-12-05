import { createRequire } from "node:module";

import { Spacing } from "../source/index.ts";
import { type CompilerAst, inspect, type Node } from "./syntax.ts";

const manifest = new URL("../../../services/frontend/package.json", import.meta.url);
const resolve = createRequire(manifest);
const { API } = await import(resolve.resolve("typescript/unstable/async"));
const ast: CompilerAst = await import(resolve.resolve("typescript/unstable/ast"));

export async function scriptSpacing(files: string[]): Promise<Map<string, Spacing>> {
  const result = new Map<string, Spacing>();
  if (files.length === 0) {
    return result;
  }

  const api = new API();
  try {
    const snapshot = await api.updateSnapshot({ openFiles: files });
    try {
      for (const file of files) {
        const project = await snapshot.getDefaultProjectForFile(file);
        const source: Node | undefined = await project?.program.getSourceFile(file);
        if (!source || source.text === undefined) {
          throw new Error(`TypeScript did not parse ${file}.`);
        }

        const spacing = new Spacing(source.text);
        inspect(ast, source, source, spacing);
        result.set(file, spacing);
      }
    } finally {
      await snapshot.dispose();
    }
  } finally {
    await api.close();
  }

  return result;
}
