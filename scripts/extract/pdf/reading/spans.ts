import type { Font } from "mupdf";

export interface Span {
  value: string;
  style: string;
  size: number;
  baseline: number;
}

export function fontStyle(font: Font, cache: Map<number, string>) {
  const id = font.pointer;
  let style = cache.get(id);

  if (style === undefined) {
    style = (font.isBold() ? "b" : "") + (font.isItalic() ? "i" : "");
    cache.set(id, style);
  }

  font.destroy();

  return style;
}

export function markup(spans: Span[]) {
  const main = spans.reduce<Span | undefined>(
    (prev, s) => (!prev || s.size > prev.size ? s : prev),
    undefined,
  );

  return spans
    .map((s) => {
      let value = s.value;

      if (!value.trim()) {
        return value;
      }

      const tags = [...s.style];

      if (
        main &&
        s.size < 0.86 * main.size &&
        Math.abs(main.baseline - s.baseline) > main.size * 0.13
      ) {
        tags.push(s.baseline < main.baseline ? "sup" : "sub");
      }

      for (const tag of tags) {
        value = `[${tag}]${value}[/${tag}]`;
      }

      return value;
    })
    .join("")
    .trim();
}
