interface Bounds {
  limit: number;
  minimumSentence?: number;
}

export function excerpt(text: string, { limit, minimumSentence = 0 }: Bounds) {
  const sentence = text.match(/^(.+?[.!?][”’"')\]]*)(?:\s|$)/s)?.[1];

  if (sentence && sentence.length >= minimumSentence && sentence.length <= limit) {
    return sentence;
  }

  if (text.length <= limit) {
    return text;
  }

  const leading = text.slice(0, limit);
  const boundary = leading.search(/\s+\S*$/);

  return `${boundary > 0 ? leading.slice(0, boundary) : leading.trimEnd()}…`;
}
