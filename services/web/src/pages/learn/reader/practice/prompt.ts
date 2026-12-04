import type { ContentBlock, ParagraphBlock } from "@atlas/core";

const query =
  /\s+(?=(?:qual|quais|quem|quando|que|como|onde|por que|de quem|o que)\b)/giu;
const closers: Record<string, string> = { "“": "”", "«": "»", '"': '"' };
const sentences = new Intl.Segmenter("pt-BR", { granularity: "sentence" });
const protectedText =
  /“[^”]*”|«[^»]*»|"[^"]*"|\\\[[\s\S]*?\\\]|\\\([\s\S]*?\\\)|\[(b|i|u|sub|sup)\][\s\S]*?\[\/\1\]/gu;
const instruction =
  /^(?:calcule|compare|construa|determine|escreva|explique|identifique|indique|justifique|mostre|resolva)\b/iu;

export function exampleText(blocks: ContentBlock[]) {
  return blocks.flatMap((block, index): ContentBlock[] => {
    const before = blocks[index - 1];

    if (
      block.type !== "paragraph" ||
      block.role !== "question" ||
      (before?.type === "paragraph" && before.role === "lead")
    ) {
      return [block];
    }

    return exampleQuestion(block);
  });
}

function exampleQuestion(block: ParagraphBlock): ParagraphBlock[] {
  const text = block.text;
  const mask = text.replace(protectedText, (part) => "x".repeat(part.length));
  const parts = Array.from(sentences.segment(mask));
  const lastContext = parts.findLast((part) => !command(part.segment));
  const start = lastContext && lastContext.index + lastContext.segment.length;

  if (!start || start >= text.length) {
    return contextOf(block);
  }

  return [
    { type: "paragraph", role: "lead", text: text.slice(0, start).trimEnd() },
    { ...block, text: text.slice(start) },
  ];
}

function command(segment: string) {
  const sentence = segment.trim();

  return sentence.endsWith("?") || instruction.test(sentence);
}

export function contextOf(question: ParagraphBlock): ParagraphBlock[] {
  const text = question.text.trim();
  const close = closers[text[0] ?? ""];
  const end = close ? text.indexOf(close, 1) : -1;

  if (end < 1) {
    return [question];
  }

  const tail = text.slice(end + 1);
  const firstQuestion = tail.indexOf("?");

  if (firstQuestion < 0) {
    return [question];
  }

  const lead = tail.slice(0, firstQuestion);
  const boundary = [...lead.matchAll(query)].findLast(
    (match) => match.index === 0 || /[.!?…]/u.test(lead[match.index - 1] ?? ""),
  );

  if (!boundary) {
    return [question];
  }

  const offset = end + 1 + boundary.index + boundary[0].length;

  return [
    { type: "paragraph", role: "lead", text: text.slice(0, offset).trimEnd() },
    { ...question, text: text.slice(offset) },
  ];
}
