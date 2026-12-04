import { type ContentBlock, joinSourceContinuation } from "@atlas/core";

import { citesHeadword, entryAt, headword } from "./entry";
import { type Definition, type Dictionary, numberedTerm } from "./terms";

export function dictionaryAt(blocks: ContentBlock[], start: number): Dictionary | null {
  const term = blocks[start];
  const indexed = numberedTerm(term);

  if (term?.type !== "heading" || (!indexed && !headword(term.text))) {
    return null;
  }

  const first = entryAt(blocks, start);

  if (!first) {
    return null;
  }

  const entries = [first];
  let cursor = start + 1 + first.paragraphs.length;

  if (indexed) {
    cursor = sequence(blocks, cursor, indexed, entries);
  }

  const source = blocks[cursor];

  if (
    source?.type !== "source" ||
    (entries.length < 2 && !citesHeadword(first, source.text ?? ""))
  ) {
    return null;
  }

  const sources = [source];
  cursor += 1;

  for (let block = blocks[cursor]; block; block = blocks[cursor]) {
    const continuation = joinSourceContinuation(sources.at(-1), block);

    if (block.type === "source") {
      sources.push(block);
    } else if (continuation) {
      sources[sources.length - 1] = continuation;
    } else {
      break;
    }

    cursor += 1;
  }

  return {
    type: "dictionary",
    start,
    blocks: blocks.slice(start, cursor),
    entries,
    sources,
  };
}

function sequence(
  blocks: ContentBlock[],
  start: number,
  first: NonNullable<ReturnType<typeof numberedTerm>>,
  entries: Definition[],
) {
  let cursor = start;

  for (
    let next = numberedTerm(blocks[cursor]);
    next;
    next = numberedTerm(blocks[cursor])
  ) {
    if (next.stem !== first.stem || next.index !== first.index + entries.length) {
      break;
    }

    const entry = entryAt(blocks, cursor);

    if (!entry) {
      break;
    }

    entries.push(entry);
    cursor += 1 + entry.paragraphs.length;
  }

  return cursor;
}
