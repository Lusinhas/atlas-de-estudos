const hidden =
  /\\\([\s\S]*?\\\)|\\\[[\s\S]*?\\\]|“[^”]*”|«[^»]*»|"[^"]*"|\[(b|strong|i|em|u|sub|sup)\][\s\S]*?\[\/\1\]/giu;
const markers = /(?<!\S)([IVXLCDM]+)\s*([.)]|[–—-])(?=\s)/gu;

function begins(text: string, offset: number) {
  let place = offset - 1;

  while (place >= 0 && /[\t ]/u.test(text.charAt(place))) {
    place--;
  }

  return place < 0 || /[.!?:;”»"'\n]/u.test(text.charAt(place));
}

export function romanItems(text: string) {
  if (!text.includes("II")) {
    return;
  }

  const masked = text.replace(hidden, (span) => " ".repeat(span.length));
  const found = [...masked.matchAll(markers)].filter(({ index }) =>
    begins(text, index),
  );
  const first = found[0];

  if (!first || found.length < 2 || first[1] !== "I") {
    return;
  }

  const items: { marker: string; text: string }[] = [];

  for (const [index, match] of found.entries()) {
    if (match[1] !== numeral(index + 1) || match[2] !== first[2]) {
      return;
    }

    const value = text
      .slice(match.index + match[0].length, found[index + 1]?.index)
      .trim();

    if (!value) {
      return;
    }

    items.push({ marker: numeral(index + 1), text: value });
  }

  const last = items.at(-1);
  const tail = last && /^(“[^”]+”|«[^»]+»|"[^"]+")\s+([\s\S]+)$/u.exec(last.text);

  if (last && tail?.[1] && tail[2]) {
    last.text = tail[1];
  }

  return { intro: text.slice(0, first.index).trimEnd(), items, tail: tail?.[2] };
}

export function numeral(value: number) {
  const values = [
    [1000, "M"],
    [900, "CM"],
    [500, "D"],
    [400, "CD"],
    [100, "C"],
    [90, "XC"],
    [50, "L"],
    [40, "XL"],
    [10, "X"],
    [9, "IX"],
    [5, "V"],
    [4, "IV"],
    [1, "I"],
  ] as const;
  let result = "";

  for (const [amount, symbol] of values) {
    result += symbol.repeat(Math.floor(value / amount));
    value %= amount;
  }

  return result;
}
