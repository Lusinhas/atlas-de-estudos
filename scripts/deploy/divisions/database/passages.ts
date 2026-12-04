import { literal } from "../../database/sql/value";
import type { Part } from "../catalog";

export function revisedPassages(part: Part) {
  return (part.revisions ?? []).map(({ block, from }) => {
    const current = part.content[block];

    if (!current || !("text" in current) || !current.text) {
      throw new Error(`Passagem de aula ausente: ${part.sourceKey} / ${block}`);
    }

    const path = literal(`$[${block}].text`);
    const before = literal(from);
    const after = literal(current.text);

    return `UPDATE lessons SET content=json_set(content,${path},${after}),
      search_text=replace(search_text,${before},${after})
      WHERE id=${literal(part.id)} AND source_key=${literal(part.sourceKey)}
        AND json_extract(content,${path})=${before};`;
  });
}
