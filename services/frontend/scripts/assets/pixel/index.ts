import { readSfntOtf, writeSfntOtf } from "@ot-builder/io-bin-sfnt";
import { Font, woff2 } from "fonteditor-core";
import subsetFont from "subset-font";
import { familyNames } from "../typeface/names";
import { rasterize } from "./raster";

export async function pixel(incisa: Uint8Array) {
  const axes = {
    targetFormat: "sfnt" as const,
    keepAllGlyphs: true,
    glyphNames: true,
    preserveNameIds: [0, 1, 2, 3, 4, 5, 6, 13, 14, 16, 17],
    variationAxes: { wght: 790 },
  };
  const instance = await subsetFont(Buffer.from(incisa), "", axes);
  const font = Font.create(instance, { type: "ttf", compound2simple: true });
  const { glyf, head } = font.get();
  const step = Math.round(head.unitsPerEm / 32);

  for (let start = 0; start < glyf.length; start += 24) {
    await Promise.all(
      glyf.slice(start, start + 24).map((glyph) => rasterize(glyph, step)),
    );
  }

  const sfnt = readSfntOtf(instance);
  const edited = font.write({ type: "ttf", hinting: false, toBuffer: true });
  const tables = readSfntOtf(edited).tables;

  for (const tag of ["glyf", "loca", "head", "hhea", "hmtx", "maxp"]) {
    const table = tables.get(tag);
    if (table) {
      sfnt.tables.set(tag, table);
    }
  }

  for (const tag of ["fpgm", "prep", "cvt ", "gasp"]) {
    sfnt.tables.delete(tag);
  }

  const name = sfnt.tables.get("name");
  if (!name) {
    throw new Error("A matriz da fonte pixelada precisa de uma tabela de nomes.");
  }

  sfnt.tables.set("name", familyNames(name, "Atlas Incisa Pixel"));
  await woff2.init();

  return woff2.encode(writeSfntOtf(sfnt));
}
