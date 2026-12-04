import type { Page as PdfPage } from "mupdf";
import type { Box, Line, Page } from "../../model";
import { clusters } from "../images";
import { position, spaces } from "../spacing";
import { fontStyle, markup, type Span } from "./spans";

export function extract(page: PdfPage, number: number): Page {
  const [x, y, right, bottom] = page.getBounds();
  const text = page.toStructuredText("preserve-images,vectors");
  const lines: Line[] = [];
  const images: Box[] = [];
  const paths: Box[] = [];
  const fonts = new Map<number, string>();
  let spans: Span[] = [];
  let bounds: Box = [0, 0, 0, 0];
  let block = 0;

  try {
    const separators = spaces(page, text);

    text.walk({
      beginTextBlock() {
        block++;
      },
      beginLine(box) {
        spans = [];
        bounds = box;
      },
      onChar(character, origin, font, size) {
        const value =
          character === "\uFFFD" && separators.has(position(font, origin))
            ? " "
            : character;
        const style = fontStyle(font, fonts);
        const last = spans.at(-1);

        if (
          last &&
          style === last.style &&
          size === last.size &&
          origin[1] === last.baseline
        ) {
          last.value += value;
        } else {
          spans.push({ value, style, size, baseline: origin[1] });
        }
      },
      endLine() {
        const value = spans
          .map((s) => s.value)
          .join("")
          .trim();

        if (value) {
          lines.push({
            page: number,
            column: 0,
            box: bounds,
            block,
            text: value,
            rich: markup(spans),
          });
        }
      },
      onImageBlock(box, _matrix, image) {
        images.push(box);
        image.destroy();
      },
      onVector(box) {
        paths.push(box);
      },
    });
  } finally {
    text.destroy();
  }

  return {
    number,
    width: right - x,
    height: bottom - y,
    lines,
    images,
    graphics: clusters(images, paths),
  };
}
