import { blocks as parse } from "~/features/editor/fields/blocks";
import type { Block } from "~/ui/practice";

export type Part =
  | { kind: "text"; value: string; origin: Block[] }
  | { kind: "block"; block: Block };

export interface Text {
  key: number;
  title: string;
  heading?: Block;
  parts: Part[];
}

let serial = 0;

export function split(value: unknown): Text[] {
  const blocks: Block[] = Array.isArray(value) ? value : prose(value);
  const texts: Text[] = [];

  for (const block of blocks) {
    if (block.type === "heading") {
      texts.push(blank(block.text ?? "", block));
      continue;
    }

    if (!texts.length) {
      texts.push(blank(""));
    }

    append(texts[texts.length - 1].parts, block);
  }

  return texts.map((text) => (text.parts.length ? text : writable(text)));
}

export function join(texts: Text[]): Block[] {
  return texts.flatMap((text) => {
    const title = text.title.trim();
    const heading = title ? [{ ...text.heading, type: "heading", text: title }] : [];

    return [...heading, ...text.parts.flatMap(blocksOf)];
  });
}

export function blank(title: string, heading?: Block): Text {
  serial += 1;

  return { key: serial, title, heading, parts: [] };
}

export function writable(text: Text): Text {
  const last = text.parts.at(-1);

  if (last?.kind === "text") {
    return text;
  }

  return { ...text, parts: [...text.parts, { kind: "text", value: "", origin: [] }] };
}

function prose(value: unknown): Block[] {
  return typeof value === "string" ? parse(value) : [];
}

function append(parts: Part[], block: Block) {
  const last = parts.at(-1);

  if (block.type !== "paragraph" || typeof block.text !== "string") {
    parts.push({ kind: "block", block });
  } else if (last?.kind === "text") {
    last.value = `${last.value}\n\n${block.text}`;
    last.origin.push(block);
  } else {
    parts.push({ kind: "text", value: block.text, origin: [block] });
  }
}

function blocksOf(part: Part): Block[] {
  if (part.kind === "block") {
    return [part.block];
  }

  const original = part.origin.map((block) => block.text).join("\n\n");

  if (part.value === original) {
    return part.origin;
  }

  return part.value
    .split(/\n\s*\n/)
    .map((text) => text.trim())
    .filter(Boolean)
    .map((text) => ({ type: "paragraph", text }));
}
