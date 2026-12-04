import { isRow } from "../../runtime";

export function previousAnchor(block: unknown, oldIndex: number, index: number) {
  if (!isRow(block) || block.type !== "heading" || block.id || oldIndex === index) {
    return block;
  }

  return { ...block, id: `aula-secao-${oldIndex + 1}` };
}

export function openingHeading(text: string, content: unknown[]) {
  const ids = new Set(content.flatMap((block) => (isRow(block) ? [block.id] : [])));
  let id = "aula-abertura";
  let next = 2;

  while (ids.has(id)) {
    id = `aula-abertura-${next++}`;
  }

  return { type: "heading", level: 2, text, id };
}
