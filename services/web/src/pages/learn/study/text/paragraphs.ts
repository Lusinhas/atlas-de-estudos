export function paragraphs(text: string) {
  const lines: string[] = [];
  const boundaries = /\\\[[\s\S]*?\\\]|\\\([\s\S]*?\\\)|\r?\n\s*\r?\n/gu;
  let start = 0;

  for (const match of text.matchAll(boundaries)) {
    if (match[0].startsWith("\\")) {
      continue;
    }

    lines.push(text.slice(start, match.index).trim());
    start = match.index + match[0].length;
  }

  lines.push(text.slice(start).trim());

  return lines.filter(Boolean);
}
