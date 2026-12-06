interface Bounds {
  limit: number;
  minimumSentence?: number;
  keepCitation?: boolean;
}

export function excerpt(
  text: string,
  { limit, minimumSentence = 0, keepCitation }: Bounds,
) {
  const sentence = text.match(/^(.+?[.!?][”’"')\]]*)(?:\s|$)/s)?.[1];

  if (
    sentence &&
    sentence.length >= minimumSentence &&
    sentence.length <= limit &&
    !(keepCitation && text.slice(sentence.length).trimStart().startsWith("("))
  ) {
    return sentence;
  }

  if (text.length <= limit) {
    return text;
  }

  const leading = text.slice(0, limit);
  const boundary = leading.search(/\s+\S*$/);

  return `${boundary > 0 ? leading.slice(0, boundary) : leading.trimEnd()}…`;
}
