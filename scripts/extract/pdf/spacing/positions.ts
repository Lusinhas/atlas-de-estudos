import type { Font, Page, Point, StructuredText } from "mupdf";
import { isBlank } from "./ink";

export function spaces(page: Page, original: StructuredText) {
  const found = new Set<string>();

  if (!original.asText().includes("\uFFFD")) {
    return found;
  }

  const glyphs = page.toStructuredText("use-gid-for-unknown-unicode,inhibit-spaces");
  const cache = new Map<string, boolean>();

  try {
    glyphs.walk({
      onChar(value, origin, font) {
        try {
          const glyph = value.codePointAt(0);

          if (glyph && glyph < 32 && blank(font, glyph, cache)) {
            found.add(position(font, origin));
          }
        } finally {
          font.destroy();
        }
      },
    });
  } finally {
    glyphs.destroy();
  }

  return found;
}

export function position(font: Font, origin: Point) {
  return `${font.pointer}:${origin[0]}:${origin[1]}`;
}

function blank(font: Font, glyph: number, cache: Map<string, boolean>) {
  const key = `${font.pointer}:${glyph}`;
  let vacant = cache.get(key);

  if (vacant === undefined) {
    vacant = isBlank(font, glyph);
    cache.set(key, vacant);
  }

  return vacant;
}
