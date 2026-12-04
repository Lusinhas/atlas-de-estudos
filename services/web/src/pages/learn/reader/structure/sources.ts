import type { ContentBlock, SourceBlock } from "@atlas/core";

export type ReadingSource = SourceBlock & { context?: string };

export interface References {
  kind: "references";
  id: string;
  aliases?: string[];
  sources: ReadingSource[];
}

export function sourceMarker(blocks: ContentBlock[], index: number) {
  const heading = blocks[index];
  const note = blocks[index + 1];
  const source = blocks[index + 2];

  return (
    heading?.type === "heading" &&
    /^\d*$/u.test(heading.text.trim()) &&
    note?.type === "paragraph" &&
    note.role === "note" &&
    source?.type === "source" &&
    Boolean(source.text?.trim()) &&
    note.text.trim() === source.text?.trim()
  );
}

export function bibliographyAt(
  blocks: ContentBlock[],
  start: number,
  title?: string,
): References | null {
  if (!isCitation(blocks[start]) || !isCitation(blocks[start + 1])) {
    return null;
  }

  const sources: SourceBlock[] = [];

  for (let offset = start; offset < blocks.length; offset++) {
    const block = blocks[offset];

    if (!isCitation(block)) {
      break;
    }

    sources.push(withContext(block, title));
  }

  return { kind: "references", id: `aula-fontes-${start + 1}`, sources };
}

export function withContext(source: SourceBlock, heading?: string): ReadingSource {
  if (
    !heading ||
    /^(?:\d+|fontes.*|referências.*|exemplo(?: resolvido)?|pratique)$/iu.test(heading)
  ) {
    return source;
  }

  return { ...source, context: `Na aula: ${heading}` };
}

function isCitation(block: ContentBlock | undefined): block is SourceBlock {
  return block?.type === "source" && Boolean(block.url);
}
