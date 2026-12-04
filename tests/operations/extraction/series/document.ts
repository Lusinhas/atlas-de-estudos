import { join } from "node:path";
import mupdf from "mupdf";

export async function document(path: string) {
  const pdf = new mupdf.PDFDocument();
  const plain = new mupdf.Font("Helvetica");
  const bold = new mupdf.Font("Helvetica-Bold");
  const face = pdf.addSimpleFont(plain, "Latin");
  const title = pdf.addSimpleFont(bold, "Latin");
  const mapping = pdf.addStream(
    [
      "begincmap /CMapType 2 def 1 begincodespacerange <00> <FF> endcodespacerange",
      "4 beginbfrange <01> <1F> <0001> <20> <20> <0003>",
      "<21> <21> <0003> <22> <FF> <0022> endbfrange endcmap",
    ].join("\n"),
    {},
  );
  face.put("ToUnicode", mapping);

  try {
    const commands = Array.from({ length: 10 }, (_, i) => {
      const y = 750 - 65 * i;
      const label = String(i + 1).padStart(2, "0");

      return [
        `BT /B 12 Tf 1 0 0 1 40 ${y} Tm (${label}) Tj /F 12 Tf`,
        "( Leia as opcoes.) Tj ET",
        `BT /F 12 Tf 1 0 0 1 40 ${y - 18} Tm (a. Primeiro exemplo!) Tj ET`,
        `BT /F 12 Tf 1 0 0 1 40 ${y - 36} Tm (b. Segundo exemplo.) Tj ET`,
      ].join("\n");
    });
    const page = pdf.addPage(
      [0, 0, 580, 820],
      0,
      { Font: { F: face, B: title } },
      commands.join("\n"),
    );
    pdf.insertPage(-1, page);
    page.destroy();
    const bytes = pdf.saveToBuffer("");

    try {
      await Bun.write(join(path, "numeros.pdf"), new Uint8Array(bytes.asUint8Array()));
    } finally {
      bytes.destroy();
    }
  } finally {
    mapping.destroy();
    face.destroy();
    title.destroy();
    plain.destroy();
    bold.destroy();
    pdf.destroy();
  }
}
