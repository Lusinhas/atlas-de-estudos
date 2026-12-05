import { type ContentBlock, plainTextFromMarkup } from "@atlas/core";

const introduction =
  /^a seguir,?\s+encontram-se\s+\d+\s+textos\s+que\s+compõem\s+a\s+coletânea\s+de\s+apoio\s+para\s+\d+\s+propostas\s+de\s+redação,\s+das\s+quais\s+apenas\s+uma\s+deverá\s+ser\s+escolhida[.!]?$/iu;
const choice = /\bescolha\s+(?:apenas\s+)?uma\s+das\s+(?:duas\s+)?propostas\b/iu;
const lead =
  /[.!?][”"’]?\s+((?:(?:em|na|no|nessa|nesse|nesta|neste)\s+[^.:!?\n]{1,90}|nel[ae]),\s+você(?:\s+deve(?:rá)?)?:)\s*$/iu;

export function displayBlocks(blocks: ContentBlock[]) {
  const instructed = blocks.some(
    (b) =>
      b.type === "list" &&
      b.items.some((item) => choice.test(plainTextFromMarkup(item))),
  );
  const result: ContentBlock[] = [];

  for (const [i, block] of blocks.entries()) {
    if (block.type !== "paragraph") {
      result.push(block);
      continue;
    }

    if (instructed && introduction.test(plainTextFromMarkup(block.text).trim())) {
      continue;
    }

    const next = blocks[i + 1];
    const match =
      next?.type === "list" || next?.type === "subitems" ? lead.exec(block.text) : null;

    if (match?.[1]) {
      const end = block.text.lastIndexOf(match[1]);
      result.push({ ...block, text: block.text.slice(0, end).trimEnd() });
      result.push({ type: "paragraph", role: "lead", text: match[1] });
    } else {
      result.push(block);
    }
  }

  return result;
}

export function keyed<T>(items: T[], identity: (item: T) => string) {
  const uses = new Map<string, number>();

  return items.map((item) => {
    const id = identity(item);
    const occurrence = (uses.get(id) ?? 0) + 1;
    uses.set(id, occurrence);

    return { item, key: JSON.stringify([id, occurrence]) };
  });
}
