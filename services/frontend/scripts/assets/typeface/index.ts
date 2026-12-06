import { readSfntOtf, writeSfntOtf } from "@ot-builder/io-bin-sfnt";
import { Font, woff2 } from "fonteditor-core";
import subsetFont from "subset-font";
import { familyNames } from "./names";
import { cutLetters } from "./outlines";
import { interpolateCrossbar } from "./weights";

const axes = {
  targetFormat: "sfnt" as const,
  keepAllGlyphs: true,
  glyphNames: true,
  notdefOutline: true,
  preserveNameIds: [
    0, 1, 2, 3, 4, 5, 6, 14, 16, 17, 256, 257, 258, 259, 260, 261, 262, 263, 264, 265,
  ],
  variationAxes: { opsz: 88, wdth: 89 },
};

export async function incisa(source: Uint8Array) {
  const instance = await subsetFont(Buffer.from(source), "", axes);
  const font = Font.create(instance, { type: "ttf", hinting: true });
  const glyphs = font.get().glyf;
  cutLetters(glyphs);

  const sfnt = readSfntOtf(instance);
  const edited = font.write({ type: "ttf", hinting: true, toBuffer: true });
  const changed = readSfntOtf(edited).tables;
  const tables = sfnt.tables;

  for (const tag of ["glyf", "loca"]) {
    tables.set(tag, required(changed, tag));
  }

  const indexFormat = required(changed, "head").readUInt16BE(50);
  required(tables, "head").writeUInt16BE(indexFormat, 50);

  const colon = glyphs.findIndex((glyph) => glyph.name === "colon");

  if (colon < 0) {
    throw new Error("Falta o glifo de dois-pontos na matriz de Atlas Incisa.");
  }

  // Os dois componentes usam o contorno do ponto deslocado duas unidades à direita.
  const left = 17;
  const offsets = required(tables, "loca");
  const start =
    indexFormat === 0
      ? 2 * offsets.readUInt16BE(colon * 2)
      : offsets.readUInt32BE(colon * 4);
  required(tables, "glyf").writeInt16BE(left, start + 2);
  required(tables, "hmtx").writeInt16BE(left, 4 * colon + 2);

  interpolateCrossbar(
    required(tables, "gvar"),
    glyphs.findIndex((glyph) => glyph.name === "T"),
  );
  tables.set("name", familyNames(required(tables, "name")));

  await woff2.init();

  return woff2.encode(writeSfntOtf(sfnt));
}

function required(tables: Map<string, Buffer>, tag: string) {
  const table = tables.get(tag);

  if (!table) {
    throw new Error(`A matriz tipográfica não contém a tabela ${tag}.`);
  }

  return table;
}
