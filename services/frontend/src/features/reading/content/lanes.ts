import type { Block } from "~/features/reading/publication";
import type { Chapter } from "./chapters";

export type Lane = "theory" | "examples" | "exercises";

const exampleTitle = /exemplo|resolução comentada|primeiro olhar/i;
const exerciseTitle = /problema de aprofundamento|prática|exercício/i;
const commented = "Resolução comentada";

export function titleLane(title: string): Lane | undefined {
  if (exampleTitle.test(title)) {
    return "examples";
  }

  return exerciseTitle.test(title) ? "exercises" : undefined;
}

export function calloutExample(block: Block, lane: Lane) {
  return lane === "theory" && block.type === "callout" && block.title === "Exemplo";
}

export function asksQuestion(block: Block, chapter: Chapter, lane: Lane) {
  const guided =
    lane === "examples" && chapter.level === 4 && !/exemplo/i.test(chapter.title);
  const context = lane === "theory" || chapter.title === commented || guided;

  return (
    block.role === "question" &&
    context &&
    !chapter.blocks.some((item) => item.role === "question")
  );
}

export function questionChapter(
  block: Block,
  index: number,
  chapter: Chapter,
  example: boolean,
): Chapter {
  return {
    id: `questao-${index}`,
    title: chapter.title,
    blocks: [block],
    origin: { anchor: anchor(chapter.id), example },
  };
}

export function commentedPrompt(chapter: Chapter, following?: Block) {
  const listed =
    chapter.title === commented && chapter.blocks.some((item) => item.type === "list");

  if (!listed || following?.role !== "question") {
    return undefined;
  }

  const parts = following.text?.match(/^(.+[.!?][”"’]?)\s+([^.!?]+\?)$/s);

  return parts
    ? [
        { ...following, role: "lead", text: parts[1] },
        { ...following, text: parts[2] },
      ]
    : [following];
}

function anchor(id: string) {
  return id.replace(/^secao-(\d+)$/, (_, n) => `aula-secao-${Number(n) + 1}`);
}
