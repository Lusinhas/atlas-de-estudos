import { join } from "node:path";
import mupdf from "mupdf";

type Row = string | [number, number, string];

const mapping = [
  "begincmap",
  "/CMapType 2 def",
  "1 begincodespacerange",
  "<00> <FF>",
  "endcodespacerange",
  "6 beginbfrange",
  "<00> <1D> <0000>",
  "<1E> <1E> <2010>",
  "<1F> <1F> <02DC>",
  "<20> <7D> <0020>",
  "<7E> <7E> <25BA>",
  "<7F> <FF> <007F>",
  "endbfrange",
  "endcmap",
].join("\n");

export async function paper(path: string, name: string, pages: Row[][], drawing = "") {
  const doc = new mupdf.PDFDocument();
  const font = new mupdf.Font("Helvetica");
  const resource = doc.addSimpleFont(font, "Latin");

  const unicode = doc.addStream(mapping, {});
  resource.put("ToUnicode", unicode);

  try {
    for (const page of pages) {
      const commands = page.map((row, i) => {
        const [x, y, line] = typeof row === "string" ? [50, 744 - i * 20, row] : row;
        const literal = line
          .replaceAll("‐", "\x1e")
          .replaceAll("►", "~")
          .replaceAll("˜", "\x1f")
          .replace(/[()\\]/gu, "\\$&");

        return `BT /F 12 Tf 1 0 0 1 ${x} ${y} Tm (${literal}) Tj ET`;
      });
      const part = doc.addPage(
        [0, 0, 580, 820],
        0,
        { Font: { F: resource } },
        Buffer.from([...commands, drawing].join("\n"), "latin1"),
      );
      doc.insertPage(-1, part);
      part.destroy();
    }

    const bytes = doc.saveToBuffer("");
    await Bun.write(join(path, `${name}.pdf`), new Uint8Array(bytes.asUint8Array()));
    bytes.destroy();
  } finally {
    unicode.destroy();
    resource.destroy();
    font.destroy();
    doc.destroy();
  }
}
