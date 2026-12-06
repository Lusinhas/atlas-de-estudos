import { createHash } from "node:crypto";

import { Comparison } from "./compare";
import { references } from "./references";
import { currentSources, priorSources } from "./repository";

function digest(value: string) {
  return createHash("sha256").update(value).digest("hex");
}

export async function compareSources(requested: string[]) {
  const current = currentSources();
  const previous = references(requested);
  const referencePaths = new Map<string, string>();
  const comparison = new Comparison(current);

  for (const ref of previous) {
    for (const file of priorSources(ref)) {
      const hash = digest(file.body);

      if (!referencePaths.has(hash)) {
        comparison.inspect(file);
      }

      referencePaths.set(hash, file.path);
    }
  }

  const equal = current.filter(({ body }) => referencePaths.has(digest(body)));
  const overlaps = comparison.report();
  console.log(
    `Fontes verificadas: ${current.length}. Referências: ${previous.join(", ")}.`,
  );
  console.log(
    `Arquivos idênticos: ${equal.length}. Arquivos com trechos em comum: ${overlaps.length}.`,
  );

  for (const { path, body } of equal) {
    console.log(`Igual: ${path} ↔ ${referencePaths.get(digest(body))}`);
  }

  for (const line of overlaps) {
    console.log(line);
  }

  if (equal.some(({ body }) => body.trim().split("\n").length > 4)) {
    throw new Error("Há um arquivo de implementação idêntico à referência.");
  }
}
