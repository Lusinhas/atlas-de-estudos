const markup =
  /\\\([\s\S]*?\\\)|\\\[[\s\S]*?\\\]|\[(\/?)(strong|em|b|i|u|sup|sub)\]/giu;

export function activeStyles(text: string, offset: number) {
  const open: string[] = [];

  for (const token of text.matchAll(markup)) {
    if (token.index >= offset) {
      break;
    }

    if (token.index + token[0].length > offset) {
      return undefined;
    }

    const tag = token[2]?.toLowerCase();

    if (!tag) {
      continue;
    }

    if (!token[1]) {
      open.push(tag);
    } else if (open.pop() !== tag) {
      return undefined;
    }
  }

  return open;
}
