const selected = /^[►▶✔✓➤➜]\s*/u;
const tickbox = /^([a-h])\s*\(\s*([x✓✔]?)\s*\)/iu;
const framed = /^(?:\(([a-h])\)|\[([a-h])\])/iu;
const punctuated = /^([a-h])(?:\)|\.(?=\s|$)|\s+[–—-]\s+)/iu;

export function choiceMark(text: string) {
  const flag = selected.exec(text);
  const rawText = text.slice(flag?.[0].length ?? 0);
  const box = tickbox.exec(rawText);
  const label = box ?? framed.exec(rawText) ?? punctuated.exec(rawText);
  const raw = label?.[1] ?? label?.[2];

  if (!raw || !label) {
    return null;
  }

  return {
    raw,
    letter: raw.toUpperCase(),
    length: (flag?.[0].length ?? 0) + label[0].length,
    selected: Boolean(flag || box?.[2]),
  };
}
