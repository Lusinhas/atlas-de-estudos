import type { Chapter, Part, References } from "../structure";
import { withContext } from "../structure/sources";

export function lessonParts(parts: Part[]) {
  const chapters: Chapter[] = [];
  const references: References[] = [];
  const aliases: string[] = [];

  for (const part of parts) {
    if (part.kind === "references") {
      references.push(part);
      continue;
    }

    const sources = part.blocks
      .filter((block) => block.type === "source")
      .map((source) => withContext(source, part.title));

    if (sources.length) {
      references.push({ kind: "references", id: `${part.id}-fontes`, sources });
    }

    if (part.sourceMarker && part.blocks.length === sources.length) {
      aliases.push(part.id);
    } else if (sources.length) {
      chapters.push(...afterSources(part));
    } else {
      chapters.push(part);
    }
  }

  const first = references[0];

  if (first && aliases.length) {
    references[0] = { ...first, aliases: [...(first.aliases ?? []), ...aliases] };
  }

  const reading = chapters.map((part, i) =>
    separateIllustration(part, chapters[i - 1]),
  );

  return { chapters: reading, references };
}

function afterSources(part: Chapter): Chapter[] {
  const position = part.blocks.findIndex(
    (block, i) =>
      block.type === "paragraph" &&
      block.role === "question" &&
      part.blocks[i - 1]?.type === "source",
  );
  const blocks = part.blocks.filter((block) => block.type !== "source");
  const feedback = part.blocks[position + 1];

  if (
    part.style !== "theory" ||
    position < 1 ||
    feedback?.type !== "callout" ||
    feedback.tone !== "success" ||
    position + 2 !== part.blocks.length
  ) {
    return blocks.length || part.title ? [{ ...part, blocks }] : [];
  }

  const lesson = part.blocks
    .slice(0, position)
    .filter((block) => block.type !== "source");

  if (!lesson.length) {
    return [{ ...part, blocks }];
  }

  return [
    { ...part, blocks: lesson },
    {
      kind: "chapter",
      id: `${part.id}-pratica`,
      level: part.level,
      style: "theory",
      title: "Pratique",
      solutionFrom: 1,
      blocks: part.blocks.slice(position),
    },
  ];
}

function separateIllustration(chapter: Chapter, previous?: Chapter): Chapter {
  const [first, second] = chapter.blocks;
  const hasDivider = first?.type === "divider";
  const image = hasDivider ? second : first;

  if (!chapter.sourceMarker || image?.type !== "figure") {
    return chapter;
  }

  const separated = previous?.blocks.at(-1)?.type === "divider";
  const blocks = hasDivider ? chapter.blocks.slice(1) : chapter.blocks;

  return {
    ...chapter,
    title: undefined,
    anchor: chapter.id,
    blocks: separated ? blocks : [{ type: "divider" }, ...blocks],
  };
}
