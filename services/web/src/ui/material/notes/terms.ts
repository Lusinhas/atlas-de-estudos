import { type ContentBlock, plainTextFromMarkup } from "@atlas/core";

export interface Term {
  number: string;
  word: string;
  label: string;
  definition: string;
}

const marker = /^(?:\[sup\](\d{1,2})\[\/sup\]|([⁰¹²³⁴⁵⁶⁷⁸⁹]{1,2}))\s*/iu;
const line = /\r?\n+(?=\s*(?:\[sup\]\d{1,2}\[\/sup\]|[⁰¹²³⁴⁵⁶⁷⁸⁹]))/iu;

export function terms(block: ContentBlock) {
  if (block.type !== "paragraph" || block.role !== "note") {
    return;
  }

  const found: Term[] = [];

  for (const row of block.text.split(line)) {
    const term = definition(row.trim());

    if (!term) {
      return;
    }

    found.push(term);
  }

  return found;
}

function definition(text: string): Term | undefined {
  const call = marker.exec(text);

  if (!call) {
    return;
  }

  const body = text.slice(call[0].length);
  const pair = /^([^:\n]{1,100}):((?:\[\/(?:b|i|u)\])*)\s*(\S[\s\S]*)$/iu.exec(body);

  if (!pair?.[1] || !pair[3]) {
    return;
  }

  const word = (pair[1] + pair[2]).trim();
  const label = plainTextFromMarkup(word);

  if (label.length < 2 || !/^\p{L}[\p{L}\p{M}\d '’.(),/-]*$/u.test(label)) {
    return;
  }

  return {
    number: (call[1] || call[2] || "").normalize("NFKC"),
    word,
    label,
    definition: pair[3],
  };
}

export function follows(text: string, word: string) {
  const before = text.trimEnd().slice(-160).toLocaleLowerCase("pt-BR").normalize("NFC");
  const label = word.toLocaleLowerCase("pt-BR").normalize("NFC");
  const term = label.replace(/\s+\([^()]+\)$/, "");

  return [term, `${term}s`].some((form) => {
    const start = before.length - form.length;

    return (
      before.endsWith(form) &&
      (start === 0 || !/[\p{L}\p{M}\d]/u.test(before.charAt(start - 1)))
    );
  });
}
