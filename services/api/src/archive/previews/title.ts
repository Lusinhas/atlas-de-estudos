export function completeTitle(preview: string, alternative: string) {
  const formula = /\\\(([\s\S]*?)(\\\)|$)|\\\[([\s\S]*?)(\\\]|$)/gu;

  for (const part of preview.matchAll(formula)) {
    if (!part[2] && !part[4]) {
      const prefix = preview.slice(0, part.index).trimEnd();

      return alternative.trim() || (prefix && `${prefix}…`);
    }
  }

  return preview;
}
