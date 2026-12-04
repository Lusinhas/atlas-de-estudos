import { referencesLast } from "../../reader/references/collect";
import type { Part, References } from "../../reader/structure";
import type { Study } from "../types";

export function bibliography(parts: Part[], study?: Study | null): References[] {
  const references = parts.filter((part) => part.kind === "references");
  const known = new Set(
    references.flatMap((part) => part.sources.map((item) => item.url)),
  );
  const relation = (study?.formulaRelation?.sources ?? []).map(([label, url]) => ({
    label,
    url,
  }));

  append(references, known, relation, "fontes-da-relacao");

  if (study?.guided) {
    append(
      references,
      known,
      study.guided.refs,
      "referencias-estudo-guiado",
      `Estudo guiado: ${study.guided.title}`,
    );
  }

  return referencesLast(references).filter((part) => part.kind === "references");
}

function append(
  references: References[],
  known: Set<string | undefined>,
  entries: { label: string; url: string }[],
  id: string,
  context?: string,
) {
  const sources = entries.flatMap(({ label, url }) => {
    if (known.has(url)) {
      return [];
    }

    known.add(url);

    return [{ type: "source" as const, text: label, url, context }];
  });

  if (sources.length) {
    references.push({ kind: "references", id, sources });
  }
}
