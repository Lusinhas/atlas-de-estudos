const sentences = new Intl.Segmenter("pt-BR", { granularity: "sentence" });
const terminal = /[.!?…][”’"')»\]]*$/u;
const budget = 230;

export function previewText(source: string) {
  const text = source.trim();
  const mask = maskFormulas(text);
  const paragraph = mask.split(/\n\s*\n/u, 1)[0] ?? "";
  const opening = sentences.segment(paragraph)[Symbol.iterator]().next().value;
  const sentence = opening?.segment.trimEnd() ?? "";

  if (sentence.length <= budget && terminal.test(sentence)) {
    return inlineExcerpt(text.slice(0, sentence.length));
  }

  const end = wordBoundary(paragraph);
  const excerpt = inlineExcerpt(text.slice(0, end).trimEnd());

  return excerpt && end < text.length ? `${excerpt}…` : excerpt;
}

function maskFormulas(text: string) {
  const formulas = /\\([[(])|\\[a-z]+/giu;
  let mask = "";
  let cursor = 0;

  for (let hit = formulas.exec(text); hit; hit = formulas.exec(text)) {
    mask += text.slice(cursor, hit.index);
    const close = hit[1] === "[" ? "\\]" : "\\)";
    const end = hit[1] && text.indexOf(close, formulas.lastIndex);

    if (typeof end !== "number" || end < 0) {
      return mask;
    }

    cursor = end + close.length;
    formulas.lastIndex = cursor;
    mask += "x".repeat(cursor - hit.index);
  }

  return mask + text.slice(cursor);
}

function wordBoundary(mask: string) {
  const words = mask.matchAll(/\S+/gu);
  let edge = 0;

  for (const word of words) {
    const end = word.index + word[0].length;

    if (edge && end > budget) {
      break;
    }

    edge = end;
  }

  return edge;
}

function inlineExcerpt(value: string) {
  return value.replace(/\\\[([\s\S]*?)\\\]/gu, "\\($1\\)");
}
