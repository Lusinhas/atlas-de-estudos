import { type ContentBlock, plainTextFromMarkup } from "@atlas/core";
import { type Excerpt, withExcerpts } from "../quotes/group";
import { follows, type Term, terms } from "./terms";

type Reading = Excerpt | Extract<ContentBlock, { type: "paragraph" }>;

export interface Endnotes {
  type: "endnotes";
  reading: Reading;
  entries: Term[];
}

export function withNotes(blocks: ContentBlock[]) {
  const result: Array<ContentBlock | Excerpt | Endnotes> = [];

  for (const block of withExcerpts(blocks, true)) {
    const entries = block.type === "paragraph" && terms(block);

    if (!entries) {
      result.push(block);
      continue;
    }

    const previous = result.at(-1);
    const reading =
      previous?.type === "endnotes"
        ? previous.reading
        : previous?.type === "excerpt" ||
            (previous?.type === "paragraph" && previous.role === "body")
          ? previous
          : undefined;

    if (!reading || !referenced(reading, entries)) {
      result.push(block);
    } else if (previous?.type === "endnotes") {
      previous.entries.push(...entries);
    } else {
      result[result.length - 1] = { type: "endnotes", entries, reading };
    }
  }

  return result;
}

function referenced(reading: Reading, entries: Term[]) {
  const texts =
    reading.type === "excerpt"
      ? reading.quotes.map((item) => item.text)
      : [reading.text];

  return texts.some((text) => {
    const pattern = /\[sup\](\d{1,2})\[\/sup\]|([⁰¹²³⁴⁵⁶⁷⁸⁹]+)/giu;

    for (const marker of text.matchAll(pattern)) {
      const number = (marker[1] ?? marker[2])?.normalize("NFKC");
      const before = plainTextFromMarkup(
        text.slice(Math.max(0, marker.index - 240), marker.index),
      );

      if (
        entries.some((entry) => entry.number === number && follows(before, entry.label))
      ) {
        return true;
      }
    }

    return false;
  });
}
