import { cp, readdir } from "node:fs/promises";
import { dirname, join } from "node:path";
import { Font } from "fonteditor-core";

export async function copyMath() {
  const root = dirname(Bun.resolveSync("katex/package.json", process.cwd()));
  const fonts = join(root, "dist/fonts");
  await cp(fonts, "dist/math/fonts", { recursive: true });
  await cp(join(root, "dist/katex.min.css"), "dist/math/katex.min.css");

  const names = new Set<string>();

  for (const filename of (await readdir(fonts)).sort()) {
    if (filename.endsWith(".ttf")) {
      const ttf = await Bun.file(join(fonts, filename)).arrayBuffer();
      const { licence } = Font.create(ttf, { type: "ttf" }).get().name;

      if (!licence?.includes("SIL Open Font License, Version 1.1")) {
        throw new Error(`Confira a licença incorporada na fonte ${filename}.`);
      }

      names.add(licence);
    }
  }

  const ofl = await Bun.file("dist/fonts/instrument/OFL.txt").text();
  const start = ofl.indexOf("SIL OPEN FONT LICENSE Version 1.1");

  if (!names.size || start < 0) {
    throw new Error(
      "Faltam os avisos das fontes matemáticas ou o texto integral da OFL.",
    );
  }

  await Bun.write("dist/math/fonts/OFL.txt", [...names, ofl.slice(start)].join("\n\n"));
}
