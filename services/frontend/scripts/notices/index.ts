import { NoticeCache } from "./cache";
import { contributors, packageNotice } from "./packages";

export async function writeNotices(builds: Bun.BuildOutput[]) {
  const cache = new NoticeCache();
  const notices = await Promise.all(
    contributors(builds).map((directory) => packageNotice(directory, cache)),
  );
  const sections = [
    "Atlas de Estudos",
    await Bun.file("../../LICENSE").text(),
    "Plus Jakarta Sans · /fonts/jakarta/OFL.txt",
    "Instrument Sans · /fonts/instrument/OFL.txt",
    "Schibsted Grotesk · /fonts/schibsted/OFL.txt",
    "Ícones IBM Carbon · Copyright IBM Corp. 2016, 2023 · /icons/LICENSE.txt",
    "Fontes matemáticas KaTeX · /math/fonts/OFL.txt",
    "Ilustrações e objetos 3D · próprios do Atlas de Estudos, sob a licença acima",
    "Swagger UI · /api/docs/license.txt · /api/docs/notice.txt · /api/docs/swagger-ui-bundle.js.LICENSE.txt · /api/docs/components.txt",
    "",
    "Bibliotecas incorporadas aos módulos JavaScript do frontend",
  ];
  const groups = new Map<string, string[]>();

  for (const { label, texts } of notices) {
    for (const text of texts) {
      const packages = groups.get(text) ?? [];
      packages.push(label);
      groups.set(text, packages);
    }
  }

  for (const [text, packages] of groups) {
    sections.push("", packages.join(", "), "", text);
  }

  const content = sections.join("\n");
  await Promise.all(
    ["dist", "build"].map((out) => Bun.write(`${out}/licenses.txt`, content)),
  );
}
